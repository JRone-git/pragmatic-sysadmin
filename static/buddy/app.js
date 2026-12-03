/* ========== BUDDY APP ==========
 * i18n-aware, demand-validated, vanilla JS. State persists in localStorage.
 * Requires: i18n.js loaded before this file.
 */

// The saved-state schema. Bumped when the shape of the stored object
// changes, so a future version can migrate instead of guessing.
const SCHEMA_VERSION = 3;

const state = {
  people: [],
  meds: [],
  notes: [],           // [{id, title, content, category, createdAt}]
  notesPin: null,      // hashed PIN for notes (XOR-based for MVP)
  notesUnlocked: false, // session-only, never persisted (see save())
  pinAttempts: 0,      // wrong-PIN attempts since the last lockout
  pinLockoutUntil: 0,  // timestamp; no PIN entry until then
  takenToday: {},      // { medId: 'Wed Jun 26 2026' }
  emails: [],          // captured upgrade leads
  lang: null,          // null = auto-detect
  visits: [],          // array of date strings
  feedback: [],        // {date, rating: 'easy'|'hard', text}
  onboardingComplete: false,
  displaySize: 'comfortable',  // 'comfortable' | 'large' | 'extra-large'
  notificationsEnabled: false, // for med alarms
  medAlarmTimers: {},           // { medId: timeoutId } — active alarm timers
  schemaVersion: SCHEMA_VERSION
};

// ========== i18n ==========
const FALLBACK = 'en';

// Plural endings a translation may use as a placeholder: "medicine{s}",
// "Medikament{e}", "señal{es}", "sinal{is}". The placeholder name is the
// ending to append when the count is not one.
const PLURAL_ENDINGS = new Set(['s', 'e', 'es', 'is', 'a', 'en', 'n', 'tä']);

function getLang() {
  if (state.lang && TRANSLATIONS[state.lang]) return state.lang;
  const nav = (navigator.language || 'en').toLowerCase();
  // Try exact match
  if (TRANSLATIONS[nav]) return nav;
  // Try base language
  const base = nav.split('-')[0];
  if (TRANSLATIONS[base]) return base;
  return FALLBACK;
}

function getNested(obj, path) {
  return path.split('.').reduce((acc, k) => (acc != null ? acc[k] : undefined), obj);
}

function t(key, params = {}) {
  const lang = getLang();
  let str = getNested(TRANSLATIONS[lang], key);
  if (str == null) str = getNested(TRANSLATIONS[FALLBACK], key);
  if (str == null) return key;
  if (typeof str !== 'string') return str; // arrays, objects handled by callers

  // Auto-substitute {number} with locale emergency number (911 US, 112 EU, etc.)
  if (str.includes('{number}')) {
    const num = TRANSLATIONS[lang].meta.emergencyNumber
             || TRANSLATIONS[FALLBACK].meta.emergencyNumber
             || '911';
    str = str.replace(/\{number\}/g, num);
  }

  // Interpolate {key} with params
  // \w is ASCII-only, which left the Finnish ending {tä} unmatched and
  // printed literally. Match any letter, not just an English one.
  return str.replace(/\{([\p{L}\p{N}_]+)\}/gu, (_, k) => {
    // Plural markers. The placeholder name IS the ending to append when the
    // count is not one: {s} -> "medicines", {e} -> "Medikamente" (German),
    // {es} -> "señales" (Spanish), {is} -> "sinais" (Portuguese).
    // The caller only has to pass the count as {n}.
    //
    // A placeholder the caller actually supplied is never a marker, so
    // {n} can be the count in one string and the German "-n" ending in
    // another. The count itself may arrive as {count} for the strings that
    // need {n} for something else.
    const count = params.n !== undefined ? params.n : params.count;
    if (params[k] === undefined && PLURAL_ENDINGS.has(k) && count !== undefined) {
      return count === 1 ? '' : k;
    }
    if (params[k] === undefined) return `{${k}}`;
    return String(params[k]);
  });
}

function applyI18n() {
  // Text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const params = el.dataset.i18nParams ? safeParse(el.dataset.i18nParams) : {};
    el.textContent = t(key, params);
  });
  // Attribute interpolation (e.g. placeholder)
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), t(key));
    });
  });
  // Document title
  const titleEl = document.querySelector('[data-i18n-meta="title"]');
  if (titleEl) {
    const baseTitle = titleEl.textContent.replace(/^Buddy\s*—\s*/, '');
    document.title = `Buddy — ${t('app.brandLine')}`;
  }
  // HTML lang attribute
  const meta = TRANSLATIONS[getLang()].meta;
  document.documentElement.lang = meta.code;
  // Update language button label
  const lc = document.getElementById('lang-current');
  if (lc) lc.textContent = meta.nativeName;
}

function safeParse(json) {
  try { return JSON.parse(json); } catch(e) { return {}; }
}

// ========== STORAGE ==========
const KEY = 'buddy-state-v2'; // bumped: schema now includes lang/visits/feedback

// Buddy runs on whatever phone a parent happens to have, and some of them
// have storage switched off: a hardened browser profile, a policy at a care
// home, an old private-browsing mode. localStorage then throws on every
// call, and the first call is at boot — so the app never starts and the
// user sees a blank page with nothing to report.
//
// So: probe storage once. If it does not work, keep the state in memory
// for the session. Buddy still works; it just forgets when the tab closes,
// and it says so in the footer rather than pretending.
let storageWorks = true;
let storageWriteFailed = false;

function probeStorage() {
  try {
    const probe = '__buddy_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch (e) {
    return false;
  }
}

// A saved blob can survive a schema change, a half-finished write, a
// hand-edit in devtools, or an app version that renamed a field. Merging it
// straight into the live state means one null in the wrong place blanks the
// whole app with no error anywhere — which is exactly what happened: six
// of seventeen malformed states crashed Buddy on load.
//
// Every field is therefore coerced to the shape the code expects. The
// defaults are the ones the fresh-install path uses.
function sanitiseState(data) {
  const str = (v, fallback) => (typeof v === 'string' ? v : fallback);
  const bool = (v, fallback) => (typeof v === 'boolean' ? v : fallback);
  const num = (v, fallback) => (typeof v === 'number' && isFinite(v) ? v : fallback);
  const arr = (v) => (Array.isArray(v) ? v : []);
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const objects = (v) => arr(v).filter(o => o && typeof o === 'object');

  return {
    people: objects(data.people),
    meds: objects(data.meds),
    notes: objects(data.notes),
    emails: arr(data.emails).filter(e => typeof e === 'string'),
    visits: arr(data.visits).filter(v => typeof v === 'string'),
    feedback: objects(data.feedback),
    notesPin: typeof data.notesPin === 'string' ? data.notesPin : null,
    pinAttempts: Math.max(0, num(data.pinAttempts, 0)),
    pinLockoutUntil: num(data.pinLockoutUntil, 0),
    takenToday: obj(data.takenToday),
    lang: (typeof data.lang === 'string' && TRANSLATIONS[data.lang]) ? data.lang : null,
    onboardingComplete: bool(data.onboardingComplete, false),
    displaySize: ['comfortable', 'large', 'extra-large'].includes(data.displaySize)
      ? data.displaySize : 'comfortable',
    notificationsEnabled: bool(data.notificationsEnabled, false),
    medAlarmTimers: obj(data.medAlarmTimers),
    schemaVersion: SCHEMA_VERSION
  };
}

function load() {
  storageWorks = probeStorage();

  let saved = null;
  if (storageWorks) {
    try {
      saved = localStorage.getItem(KEY);
    } catch (e) {
      console.warn('Could not read saved data', e);
      storageWorks = false;
    }
  }

  if (saved) {
    try {
      const data = JSON.parse(saved);
      // A saved state that is an array or a plain string is not a state.
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        Object.assign(state, sanitiseState(data));
        // Session-only flags never come back from storage.
        state.notesUnlocked = false;
      }
    } catch (e) {
      console.warn('Could not load saved data', e);
    }
  }

  // First-time demo data (only if no onboarding completed and no people/meds yet)
  if (state.people.length === 0 && state.meds.length === 0 && !state.onboardingComplete) {
    state.people = [
      { id: 'p1', name: 'Sarah (Daughter)', phone: '5551234567', relation: 'Family' },
      { id: 'p2', name: 'Dr. Williams', phone: '5559876543', relation: 'Doctor' }
    ];
    state.meds = [
      { id: 'm1', name: 'Blood pressure pill', time: 'Morning', notes: 'Take with food' },
      { id: 'm2', name: 'Vitamin D', time: 'Morning', notes: '' },
      { id: 'm3', name: 'Cholesterol pill', time: 'Evening', notes: '' }
    ];
    save();
  }
}

// The footer warning. It has to be re-evaluated whenever the answer can
// change, not only at boot: storage can be switched off by a policy halfway
// through a session, and a full disk can start refusing writes after the
// app has been running for an hour. Checking once at startup meant a person
// could lose an afternoon's notes with nothing on screen to say so.
function updateStorageWarning() {
  const warn = $('#storage-warn');
  if (!warn) return;
  warn.classList.toggle('hidden', !( !storageWorks || storageWriteFailed ));
}

function save() {
  if (!storageWorks) {
    // In-memory only. The footer says so.
    updateStorageWarning();
    return;
  }
  try {
    // notesUnlocked is session-only. load() resets it, but writing it out
    // at all is a landmine: any future code that trusted the stored flag
    // would open somebody's passwords without the PIN.
    const persisted = { ...state };
    delete persisted.notesUnlocked;
    localStorage.setItem(KEY, JSON.stringify(persisted));
    storageWriteFailed = false;
  } catch (e) {
    console.warn('Could not save', e);
    // The write failed but reading may still work, so storage is not
    // switched off — the person is just told their last change did not
    // stick.
    storageWriteFailed = true;
  }
  updateStorageWarning();
}

// ========== HELPERS ==========
function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function mdBold(s) {
  // Convert **text** to <strong>text</strong>
  return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function today() { return new Date().toDateString(); }

function formatTime12(hhmm) {
  if (!hhmm) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h === 0 ? 12 : (h > 12 ? h - 12 : h);
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function phoneFormat(p) {
  const d = String(p || '').replace(/\D/g, '');
  if (d.length === 10) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;
  if (d.length === 11 && d.startsWith('1')) return `(${d.slice(1,4)}) ${d.slice(4,7)}-${d.slice(7)}`;
  return p;
}

// Resize + compress an image file to a small data URL (for localStorage)
async function processImageFile(file, maxSize = 256, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Not an image'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = e => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image decode failed'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height / width) * maxSize);
            width = maxSize;
          } else {
            width = Math.round((width / height) * maxSize);
            height = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          reject(err);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ========== NAV ==========
function show(name) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const screen = $(`[data-screen="${name}"]`);
  if (screen) screen.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
  const goBtn = e.target.closest('[data-go]');
  if (goBtn) { show(goBtn.dataset.go); return; }
  const backBtn = e.target.closest('[data-back]');
  if (backBtn) {
    if ($('[data-screen="topic"].active')) show('help');
    else show('home');
    return;
  }
});

// ========== HOME ==========
function renderHome() {
  const d = new Date();
  const locale = TRANSLATIONS[getLang()].meta.dateLocale;
  const opts = { weekday: 'long', month: 'long', day: 'numeric' };
  $('#today-date').textContent = d.toLocaleDateString(locale, opts);

  const hour = d.getHours();
  const greeting = hour < 12 ? t('time.morning') :
                   hour < 18 ? t('time.afternoon') :
                   t('time.evening');
  $('#greeting').textContent = greeting;

  const td = today();
  const taken = state.meds.filter(m => state.takenToday[m.id] === td).length;
  const total = state.meds.length;
  let status;
  if (total === 0) status = t('checkin.empty');
  else if (taken === 0) status = t('checkin.pending', { n: total });
  else if (taken === total) status = t('checkin.done', { total });
  else status = t('checkin.partial', { taken, total, n: taken });
  $('#checkin-status').textContent = status;
}

// ========== PEOPLE ==========
function renderPeople() {
  const list = $('#people-list');
  if (state.people.length === 0) {
    list.innerHTML = `<li class="hint" style="padding:1rem 0;">${escapeHtml(t('people.empty'))}</li>`;
    return;
  }
  list.innerHTML = state.people.map(p => {
    const avatar = p.photo
      ? `<img class="avatar avatar-photo" src="${p.photo}" alt="${escapeHtml(p.name)}" />`
      : `<div class="avatar">${escapeHtml(p.name.charAt(0).toUpperCase())}</div>`;
    return `
    <li class="list-item" data-id="${p.id}">
      ${avatar}
      <div class="body">
        <div class="name">${escapeHtml(p.name)}</div>
        <div class="sub">${escapeHtml(p.relation || phoneFormat(p.phone))}</div>
      </div>
      <a class="action" href="tel:${escapeHtml(p.phone)}">${escapeHtml(t('meds.taken').includes('Taken') ? 'Call' : t('form.save').replace('Guardar','Llamar'))}</a>
      <button class="delete" aria-label="${escapeHtml(t('people.delete'))} ${escapeHtml(p.name)}">×</button>
    </li>
  `;
  }).join('');

  // Replace action labels properly with "Call" in the right language
  $$('#people-list .action').forEach(a => {
    a.textContent = callLabel();
  });

  list.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const item = e.target.closest('.list-item');
      const id = item.dataset.id;
      const person = state.people.find(p => p.id === id);
      if (confirm(t('people.removeConfirm', { name: person.name }))) {
        state.people = state.people.filter(p => p.id !== id);
        save();
        renderPeople();
        renderSafetyList();
        renderOnboardingLists();
        toast(t('toast.removed'));
      }
    });
  });
}

function callLabel() {
  // Simple call label per language
  const map = { en: 'Call', es: 'Llamar', fr: 'Appeler', de: 'Anrufen', pt: 'Ligar', zh: '拨打', fi: 'Soita' };
  return map[getLang()] || 'Call';
}

// Update the tel: href on emergency buttons to match the locale's number
function updateEmergencyLinks() {
  const num = TRANSLATIONS[getLang()].meta.emergencyNumber || '911';
  document.querySelectorAll('[data-emergency]').forEach(el => {
    el.setAttribute('href', `tel:${num}`);
  });
}

// ========== MEDS ==========
function renderMeds() {
  const td = today();
  const taken = state.meds.filter(m => state.takenToday[m.id] === td).length;
  const total = state.meds.length;
  const pct = total === 0 ? 0 : (taken / total) * 100;

  $('#meds-progress').innerHTML = `
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="progress-text">${taken}/${total}</div>
  `;

  const list = $('#meds-list');
  if (state.meds.length === 0) {
    list.innerHTML = `<li class="hint" style="padding:1rem 0;">${escapeHtml(t('meds.empty'))}</li>`;
    return;
  }
  list.innerHTML = state.meds.map(m => {
    const isTaken = state.takenToday[m.id] === td;
    const hasAlarm = !!m.alarmTime;
    return `
      <li class="list-item med-item ${isTaken ? 'taken' : ''} ${hasAlarm ? 'has-alarm' : ''}" data-id="${m.id}">
        <button class="check" aria-label="Mark ${escapeHtml(m.name)} as taken"></button>
        <div class="body">
          <div class="name">${escapeHtml(m.name)}</div>
          <div class="sub">${escapeHtml(m.time)}${m.notes ? ' · ' + escapeHtml(m.notes) : ''}</div>
          ${hasAlarm ? `<div class="alarm-info">🔔 ${escapeHtml(formatTime12(m.alarmTime))}</div>` : ''}
        </div>
        <button class="alarm-toggle" data-id="${m.id}" aria-label="${escapeHtml(t('meds.alarm'))}: ${escapeHtml(m.name)}">
          ${hasAlarm ? '🔔' : '🔕'}
        </button>
        <button class="delete" aria-label="${escapeHtml(t('people.delete'))} ${escapeHtml(m.name)}">×</button>
      </li>
    `;
  }).join('');

  list.querySelectorAll('.check').forEach(el => {
    el.addEventListener('click', (e) => {
      const id = e.target.closest('.list-item').dataset.id;
      if (state.takenToday[id] === td) {
        delete state.takenToday[id];
      } else {
        state.takenToday[id] = td;
        toast(t('meds.taken'));
      }
      save();
      renderMeds();
      renderHome();
    });
  });

  list.querySelectorAll('.alarm-toggle').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('.alarm-toggle').dataset.id;
      openAlarmModal(id);
    });
  });

  list.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('.list-item').dataset.id;
      const med = state.meds.find(m => m.id === id);
      if (confirm(t('meds.removeConfirm', { name: med.name }))) {
        // Clear alarm timer if any
        if (state.medAlarmTimers[id]) {
          clearTimeout(state.medAlarmTimers[id]);
          delete state.medAlarmTimers[id];
        }
        state.meds = state.meds.filter(m => m.id !== id);
        delete state.takenToday[id];
        save();
        renderMeds();
        renderHome();
        toast(t('toast.removed'));
      }
    });
  });
}

// ========== MEDICINE ALARMS (Web Notification API) ==========
let pendingAlarmMedId = null;

async function ensureNotificationPermission() {
  if (!('Notification' in window)) {
    toast(t('meds.alarmUnsupported'));
    return false;
  }
  if (Notification.permission === 'granted') {
    state.notificationsEnabled = true;
    save();
    return true;
  }
  if (Notification.permission === 'denied') {
    toast(t('meds.alarmDenied'));
    return false;
  }
  // 'default' — ask
  try {
    const perm = await Notification.requestPermission();
    state.notificationsEnabled = (perm === 'granted');
    save();
    return perm === 'granted';
  } catch (e) {
    return false;
  }
}

function scheduleMedAlarm(med) {
  // Clear any existing timer for this med
  if (state.medAlarmTimers[med.id]) {
    clearTimeout(state.medAlarmTimers[med.id]);
    delete state.medAlarmTimers[med.id];
  }
  if (!med.alarmTime) return;
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  // Calculate next occurrence
  const [h, m] = med.alarmTime.split(':').map(Number);
  const now = new Date();
  const next = new Date();
  next.setHours(h, m, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  const ms = next - now;

  const timerId = setTimeout(() => {
    // Check med still exists and isn't taken today
    const live = state.meds.find(x => x.id === med.id);
    if (!live) return;
    if (state.takenToday[med.id] === today()) return; // already taken
    try {
      new Notification(t('meds.alarmNotify', { name: med.name, time: med.time }), {
        body: med.notes || t('meds.alarmDefaultBody'),
        tag: 'buddy-med-' + med.id,
        requireInteraction: true,
        icon: '/buddy/favicon.ico'
      });
    } catch (e) {
      console.warn('Notification failed', e);
    }
    // Re-schedule for tomorrow
    scheduleMedAlarm(live);
  }, ms);
  state.medAlarmTimers[med.id] = timerId;
}

function rescheduleAllMedAlarms() {
  // Clear all existing timers
  Object.values(state.medAlarmTimers).forEach(clearTimeout);
  state.medAlarmTimers = {};
  // Schedule each med with an alarm
  state.meds.forEach(med => {
    if (med.alarmTime) scheduleMedAlarm(med);
  });
}

function openAlarmModal(medId) {
  const med = state.meds.find(m => m.id === medId);
  if (!med) return;
  pendingAlarmMedId = medId;
  const title = $('#modal-title');
  const body = $('#modal-body');
  title.textContent = t('meds.alarmTitle', { name: med.name });
  const hasAlarm = !!med.alarmTime;
  body.innerHTML = `
    <p class="hint">${escapeHtml(t('meds.alarmHint'))}</p>
    <label class="modal-label">${escapeHtml(t('meds.alarmTime'))}</label>
    <input type="time" id="alarm-time" value="${escapeHtml(med.alarmTime || '08:00')}" />
    <p class="hint" style="margin-top: 0.75rem;">${escapeHtml(t('meds.alarmNote'))}</p>
    ${hasAlarm ? `<button type="button" class="secondary block" id="alarm-clear" style="margin-top:1rem;">${escapeHtml(t('meds.alarmClear'))}</button>` : ''}
  `;
  modalMode = 'alarm';
  $('#modal').classList.add('show');
  if (hasAlarm) {
    const clearBtn = $('#alarm-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const med = state.meds.find(m => m.id === pendingAlarmMedId);
        if (med) {
          med.alarmTime = null;
          if (state.medAlarmTimers[med.id]) {
            clearTimeout(state.medAlarmTimers[med.id]);
            delete state.medAlarmTimers[med.id];
          }
          save();
          renderMeds();
          closeModal();
          toast(t('meds.alarmCleared'));
        }
      });
    }
  }
}

// ========== SAFETY ==========
function renderSafetyList() {
  const list = $('#safety-list');
  if (state.people.length === 0) {
    list.innerHTML = `<li class="hint" style="padding:0.5rem 0;">${escapeHtml(t('safety.emptyTrusted'))}</li>`;
    return;
  }
  list.innerHTML = state.people.slice(0, 5).map(p => `
    <li class="list-item">
      <div class="avatar">${escapeHtml(p.name.charAt(0).toUpperCase())}</div>
      <div class="body">
        <div class="name">${escapeHtml(p.name)}</div>
        <div class="sub">${escapeHtml(p.relation || t('safety.trustedTitle'))}</div>
      </div>
      <a class="action" href="tel:${escapeHtml(p.phone)}">${callLabel()}</a>
    </li>
  `).join('');
}

// ========== SCAM CHECK ==========
//
// Hits are scored, not counted. One weak signal is a nudge; several strong
// signals are an alarm. The pattern data lives in scam-patterns.js, which is
// loaded before this file — see the comment at the top of it for why the
// patterns have to be per language.

const SIGNAL_WEIGHT = {
  urgency: 2, payment: 3, authority: 1, verify: 2, link: 1, prize: 2,
  sensitive: 2, threat: 2, familyEmergency: 3, fakeCompany: 2
};

// Signals that work whatever language the message is in, because they are
// about the shape of a message rather than its words.
const NEUTRAL_SIGNALS = [
  { label: 'link', weight: 1, re: /(https?:\/\/|www\.)\S+/i },
  { label: 'shortener', weight: 2, re: /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rebrand\.ly|shorturl\.at|t\.ly|tiny\.cc|rb\.gy)\b/i },
  { label: 'shouting', weight: 1, re: /\b[A-Z]{8,}\b/ }
];

const CJK_LANGS = new Set(['zh']);

// How far apart a pair of words can be and still count as one phrase:
// "Mum" and "hospital", "Amazon" and "refund".
const PAIR_WINDOW = 60;

function escapePhrase(p) {
  return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Builds a case-insensitive matcher for a list of phrases.
//
// Latin scripts get letter boundaries so "urgent" does not fire twice on
// "urgently". A plain \b cannot do this job on its own: JavaScript's \b only
// knows about ASCII word characters, so a phrase ending in an accented
// character ("sofort" is fine, but "über" is not) would never match.
// Chinese has no word boundaries at all, so those languages match on plain
// substrings.
function phraseMatcher(phrases, lang) {
  if (!phrases || !phrases.length) return null;
  const escaped = phrases
    .map(escapePhrase)
    .sort((a, b) => b.length - a.length)
    .join('|');
  if (CJK_LANGS.has(lang)) return new RegExp(escaped, 'iu');
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${escaped})(?![\\p{L}\\p{N}])`, 'iu');
}

// The matchers are built once. Rebuilding a dozen regexes on every keypress
// on an old phone is not free.
let SCAM_MATCHERS = null;
function scamMatchers() {
  if (SCAM_MATCHERS) return SCAM_MATCHERS;
  SCAM_MATCHERS = {};
  for (const lang of SCAM_LANGS) {
    const bySignal = {};
    const words = SCAM_WORDS[lang] || {};
    for (const signal of Object.keys(words)) {
      // `sensitive` has its own matcher, below.
      if (signal === 'sensitive') continue;
      bySignal[signal] = phraseMatcher(words[signal], lang);
    }
    SCAM_MATCHERS[lang] = bySignal;
  }
  return SCAM_MATCHERS;
}

// The `sensitive` signal fires only when a sensitive phrase and a demand
// verb share a sentence. "Your social security number is not required for
// this appointment" mentions a sensitive thing without asking for it, and
// flagging that is how a checker teaches people to ignore it.
function sensitiveHit(text, lang) {
  const words = SCAM_WORDS[lang];
  const demands = SCAM_DEMANDS[lang];
  if (!words || !words.sensitive || !demands) return false;
  const nounRe = phraseMatcher(words.sensitive, lang);
  const demandRe = phraseMatcher(demands, lang);
  if (!nounRe || !demandRe) return false;

  const sentences = text.split(/[.!?\n;]+/);
  for (const s of sentences) {
    if (!s.trim()) continue;
    if (!nounRe.test(s)) continue;
    if (demandRe.test(s)) return true;
  }

  // A stated value is a request in disguise: "your verification code is
  // 839104". The number has to sit right next to the phrase.
  const escaped = words.sensitive
    .map(escapePhrase)
    .sort((a, b) => b.length - a.length)
    .join('|');
  if (CJK_LANGS.has(lang)) {
    return new RegExp(`(?:${escaped})[^\\n]{0,12}?\\d{4,}`, 'iu').test(text);
  }
  return new RegExp(
    `(?:^|[^\\p{L}\\p{N}])(?:${escaped})(?![\\p{L}\\p{N}])[^.!?\\n]{0,15}?\\b(?:is|was|are|:)\\b[^.!?\\n]{0,15}?\\d{4,}`,
    'iu'
  ).test(text);
}

// Two signals are about two things appearing near each other. The distance
// limit stops "Mum" in one sentence and "hospital" in the next from
// matching each other.
function pairHit(text, lang, signal) {
  const pair = (SCAM_PAIRS[lang] || {})[signal];
  if (!pair) return false;
  const whoRe = phraseMatcher(pair.who, lang);
  const whatRe = phraseMatcher(pair.what, lang);
  if (!whoRe || !whatRe) return false;
  const global = new RegExp(whatRe.source, whatRe.flags + 'g');
  let m;
  while ((m = global.exec(text)) !== null) {
    const before = ' ' + text.slice(Math.max(0, m.index - PAIR_WINDOW), m.index);
    if (whoRe.test(before)) return true;
    if (m.index === global.lastIndex) global.lastIndex++;
  }
  return false;
}

// Scores a message in one language. Returns the total weight and the
// signals that fired.
function scoreText(text, lang) {
  const hits = new Map();
  const add = (label, weight) => {
    hits.set(label, Math.max(hits.get(label) || 0, weight));
  };

  const bySignal = scamMatchers()[lang] || {};
  for (const signal of Object.keys(bySignal)) {
    const re = bySignal[signal];
    if (re && re.test(text)) add(signal, SIGNAL_WEIGHT[signal] || 1);
  }

  if (sensitiveHit(text, lang)) add('sensitive', SIGNAL_WEIGHT.sensitive);
  if (pairHit(text, lang, 'familyEmergency')) add('familyEmergency', SIGNAL_WEIGHT.familyEmergency);
  if (pairHit(text, lang, 'fakeCompany')) add('fakeCompany', SIGNAL_WEIGHT.fakeCompany);

  let score = 0;
  for (const w of hits.values()) score += w;
  return { score, hits };
}

// The signals that do not belong to any language: a shortened link,
// shouting in capitals, a bare URL. They are scored on their own,
// because they are not evidence about the words in the message - and
// keeping them out of the language score is what lets every language be
// checked properly (see checkScam).
function scoreNeutral(text) {
  const hits = new Map();
  for (const n of NEUTRAL_SIGNALS) {
    if (n.re.test(text)) hits.set(n.label, n.weight);
  }
  let score = 0;
  for (const w of hits.values()) score += w;
  return { score, hits };
}

function checkScam(text) {
  const trimmed = (text || '').trim();
  if (trimmed.length < 10) {
    return { level: 'neutral', msg: t('safety.tooShort'), score: 0, lang: getLang() };
  }

  const primary = getLang();
  let best = scoreText(trimmed, primary);
  let usedLang = primary;

  // A Finnish user may paste an English message, and a parent who reads two
  // languages may paste either one. So every language is checked, and the
  // one whose words match best is the one the app reports.
  //
  // Every language, not only the others as a fallback. The first version
  // tried the rest only when the app's own language found nothing at all,
  // and nearly every scam has a link in it. The link alone was enough to
  // stop the search, so a German scam pasted into an English app was
  // scored on the link and never on the German words: a warning instead
  // of an alarm, and a note saying it had looked in English.
  for (const lang of SCAM_LANGS) {
    if (lang === primary) continue;
    const alt = scoreText(trimmed, lang);
    // Strictly greater, so the app's own language wins a tie.
    if (alt.score > best.score) { best = alt; usedLang = lang; }
  }

  // The language-neutral signals are added on top: they are true whoever
  // wrote the message.
  const neutral = scoreNeutral(trimmed);
  for (const [label, weight] of neutral.hits) {
    best.hits.set(label, Math.max(best.hits.get(label) || 0, weight));
  }
  const total = best.score + neutral.score;

  const labels = Array.from(best.hits.keys());
  const n = labels.length;
  const joined = labels.map(l => t(`scamPatterns.${l}`)).join('; ');

  let level, msg;
  if (total === 0) {
    level = 'ok';
    msg = t('safety.clean');
  } else if (total <= 1) {
    level = 'maybe';
    msg = t('safety.maybe');
  } else if (total < 4) {
    level = 'warn';
    msg = t('safety.risky', { n, s: n, hits: joined });
  } else {
    level = 'danger';
    msg = t('safety.danger', { n, s: n, hits: joined });
  }

  const langName = (TRANSLATIONS[usedLang] && TRANSLATIONS[usedLang].meta.nativeName) || usedLang;
  return { level, msg, score: total, lang: usedLang, langName };
}

// ========== TOPICS ==========
function renderTopics() {
  const div = $('#topics');
  const topics = getNested(TRANSLATIONS[getLang()], 'topics') || getNested(TRANSLATIONS[FALLBACK], 'topics');
  div.innerHTML = Object.entries(topics).map(([id, t0]) => `
    <button class="topic" data-topic="${id}">
      <span class="icon">${topicEmoji(id)}</span>
      <span>${escapeHtml(t0.title)}</span>
    </button>
  `).join('');

  div.querySelectorAll('.topic').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.topic;
      const topic = getNested(TRANSLATIONS[getLang()], `topics.${id}`) || getNested(TRANSLATIONS[FALLBACK], `topics.${id}`);
      const content = $('#topic-content');
      content.innerHTML = `
        <h2>${topicEmoji(id)} ${escapeHtml(topic.title)}</h2>
        ${topic.steps.map((s, i) => `
          <div class="step">
            <span class="num">${i + 1}</span>
            <span>${escapeHtml(s)}</span>
          </div>
        `).join('')}
        <button class="primary block" data-go="help" style="margin-top:1.25rem;" data-i18n="nav.backToHelp">${escapeHtml(t('nav.backToHelp'))}</button>
      `;
      show('topic');
    });
  });
}

function topicEmoji(id) {
  const map = {
    screenshotIphone: '📸', screenshotAndroid: '📸',
    facetime: '📹', duo: '📹',
    sendphoto: '🖼️', wifi: '📶', update: '🔄',
    password: '🔑', textsize: '🔍', ringtone: '🔔'
  };
  return map[id] || '💡';
}

// ========== MODAL ==========
let modalMode = null;

$('#add-person').addEventListener('click', () => openModal('person'));
$('#add-med').addEventListener('click', () => openModal('med'));
$('#modal-cancel').addEventListener('click', closeModal);
$('#modal-save').addEventListener('click', saveModal);

function openModal(mode) {
  modalMode = mode;
  const title = $('#modal-title');
  const body = $('#modal-body');
  if (mode === 'person') {
    title.textContent = t('people.addTitle');
    body.innerHTML = `
      <div class="photo-upload">
        <div class="photo-preview" id="m-photo-preview" aria-hidden="true">
          <span class="photo-placeholder">📷</span>
        </div>
        <label class="photo-button" for="m-photo-input">
          <span class="photo-button-icon">📷</span>
          <span>${escapeHtml(t('people.addPhoto'))}</span>
        </label>
        <input type="file" id="m-photo-input" accept="image/*" capture="environment" hidden />
        <button type="button" class="photo-clear hidden" id="m-photo-clear">${escapeHtml(t('people.removePhoto'))}</button>
      </div>
      <label class="modal-label">${escapeHtml(t('form.name'))}</label>
      <input type="text" id="m-name" placeholder="${escapeHtml(t('form.placeholderPersonName'))}" autofocus />
      <label class="modal-label">${escapeHtml(t('form.phone'))}</label>
      <input type="tel" id="m-phone" placeholder="${escapeHtml(t('form.placeholderPhone'))}" />
      <label class="modal-label">${escapeHtml(t('form.relation'))}</label>
      <input type="text" id="m-rel" placeholder="${escapeHtml(t('form.placeholderRelation'))}" />
    `;
  } else {
    title.textContent = t('meds.addTitle');
    body.innerHTML = `
      <label class="modal-label">${escapeHtml(t('form.name'))}</label>
      <input type="text" id="m-name" placeholder="${escapeHtml(t('form.placeholderMedName'))}" autofocus />
      <label class="modal-label">${escapeHtml(t('form.medTime'))}</label>
      <input type="text" id="m-time" placeholder="${escapeHtml(t('form.placeholderMedTime'))}" />
      <label class="modal-label">${escapeHtml(t('form.notes'))}</label>
      <input type="text" id="m-rel" placeholder="${escapeHtml(t('form.placeholderNotes'))}" />
    `;
  }
  $('#modal').classList.add('show');
  setTimeout(() => $('#m-name').focus(), 50);
  // Wire up photo upload for person modal
  if (mode === 'person') {
    wirePersonPhotoUpload();
  }
}

// Track photo being edited in current modal
let _pendingPhoto = null;

function wirePersonPhotoUpload() {
  const input = $('#m-photo-input');
  const preview = $('#m-photo-preview');
  const clearBtn = $('#m-photo-clear');
  if (!input) return;

  input.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await processImageFile(file);
      _pendingPhoto = dataUrl;
      preview.innerHTML = `<img src="${dataUrl}" alt="" />`;
      clearBtn?.classList.remove('hidden');
    } catch (err) {
      toast(t('people.photoError'));
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      _pendingPhoto = null;
      preview.innerHTML = '<span class="photo-placeholder">📷</span>';
      clearBtn.classList.add('hidden');
      input.value = '';
    });
  }
}

function closeModal() {
  $('#modal').classList.remove('show');
  modalMode = null;
  _pendingPhoto = null;
  pendingAlarmMedId = null;
}

function saveModal() {
  // Each modal type has its own fields. The note form has #n-title and
  // #n-content, the alarm form has #alarm-time, and only the person and
  // medicine forms have #m-name.
  //
  // This used to read $('#m-name').value before looking at modalMode, so
  // saving a note threw "Cannot read properties of null" every single time
  // and the note was never saved. The note feature shipped broken and
  // stayed broken because nothing in the build checked the save path.
  if (modalMode === 'note') {
    const content = $('#n-content').value.trim();
    const title = $('#n-title').value.trim();
    if (!content) {
      alert(t('form.needContent'));
      $('#n-content').focus();
      return;
    }
    const selectedCat = $('#modal-body').querySelector('.category-option.selected');
    const category = selectedCat ? selectedCat.dataset.cat : 'other';
    if (modalEditing) {
      modalEditing.title = title || content.substring(0, 30);
      modalEditing.content = content;
      modalEditing.category = category;
    } else {
      state.notes.push({
        id: 'n' + Date.now(),
        title: title || content.substring(0, 30),
        content,
        category,
        createdAt: new Date().toISOString()
      });
    }
    save();
    renderNotesList();
    modalEditing = null;
    recordEvent('buddy_note_saved');
    toast(t('toast.saved'));
    closeModal();
    return;
  }

  if (modalMode === 'alarm') {
    const time = $('#alarm-time').value;
    if (!time) { alert(t('meds.alarmTimeRequired')); return; }
    const med = state.meds.find(m => m.id === pendingAlarmMedId);
    if (med) {
      med.alarmTime = time;
      save();
      // Request permission + schedule
      ensureNotificationPermission().then(granted => {
        if (granted) {
          scheduleMedAlarm(med);
          renderMeds();
          toast(t('meds.alarmSet', { time: formatTime12(time) }));
        } else {
          renderMeds();
          toast(t('meds.alarmSetNoNotify', { time: formatTime12(time) }));
        }
      });
      pendingAlarmMedId = null;
    }
    closeModal();
    return;
  }

  // person and medicine forms
  const name = $('#m-name').value.trim();
  if (!name) {
    alert(t('form.needName'));
    $('#m-name').focus();
    return;
  }
  if (modalMode === 'person') {
    const phone = $('#m-phone').value.trim().replace(/\D/g, '');
    if (!phone) {
      alert(t('form.needPhone'));
      $('#m-phone').focus();
      return;
    }
    state.people.push({
      id: 'p' + Date.now(),
      name,
      phone,
      relation: $('#m-rel').value.trim(),
      photo: _pendingPhoto || null
    });
    _pendingPhoto = null;
    save();
    renderPeople();
    renderSafetyList();
    renderOnboardingLists();
    recordEvent('buddy_person_added');
    toast(t('toast.added'));
  } else if (modalMode === 'med') {
    state.meds.push({
      id: 'm' + Date.now(),
      name,
      time: $('#m-time').value.trim() || 'Anytime',
      notes: $('#m-rel').value.trim()
    });
    save();
    renderMeds();
    renderHome();
    renderOnboardingLists();
    recordEvent('buddy_med_added');
    toast(t('toast.added'));
  }
  closeModal();
}

// ========== SCAM CHECK HANDLER ==========
$('#check-scam').addEventListener('click', () => {
  const text = $('#scam-input').value;
  const result = checkScam(text);
  const out = $('#scam-result');
  out.className = `result show ${result.level}`;
  out.textContent = result.msg;
  // Say which language was checked. A checker that only reads English
  // words must not imply it read the whole message.
  const note = $('#scam-note');
  if (note) {
    note.textContent = result.lang ? t('safety.languageNote', { lang: result.langName }) : '';
    note.classList.toggle('hidden', !result.lang);
  }
  recordEvent('buddy_scam_check', { result: result.level });
});
// ========== UPGRADE MODAL ==========
// The address the waitlist mail goes to. The same address the rest of the
// site uses, so there is one place to change it if it ever moves.
const BUDDY_CONTACT = 'pragmatic@pragmaticsysadmin.help';

$('#upgrade-btn').addEventListener('click', () => $('#upgrade-modal').classList.add('show'));
$('#upgrade-cancel').addEventListener('click', () => $('#upgrade-modal').classList.remove('show'));
$('#upgrade-save').addEventListener('click', () => {
  const email = $('#upgrade-email').value.trim();
  if (!email || !email.includes('@') || !email.includes('.')) {
    alert(t('upgrade.badEmail'));
    return;
  }
  state.emails = state.emails || [];
  if (!state.emails.includes(email)) state.emails.push(email);
  save();
  recordEvent('buddy_upgrade_interest');
  $('#upgrade-email').value = '';
  $('#upgrade-modal').classList.remove('show');

  // The waitlist used to save the address on the phone and stop there.
  // That meant the promise "leave your email and we'll let you know" could
  // never be kept: the only copy of the address was on the reader's own
  // device, and the person who would send the news never saw it.
  //
  // Now the address opens in the reader's own mail app, pre-filled, and
  // they press send. Nothing is sent without them asking for it, and the
  // address they typed is the one that arrives.
  const subject = encodeURIComponent('Buddy Plus — please let me know when it launches');
  const body = encodeURIComponent(
    'Please let me know when Buddy Plus launches.\n\n' +
    'The email address to use: ' + email + '\n'
  );
  toast(t('upgrade.sent'));
  window.location.href = 'mailto:' + encodeURIComponent(BUDDY_CONTACT) + '?subject=' + subject + '&body=' + body;
});

// ========== LANGUAGE MODAL ==========
$('#lang-btn').addEventListener('click', () => {
  const list = $('#lang-list');
  list.innerHTML = Object.values(TRANSLATIONS).map(l => `
    <button class="lang-option ${l.meta.code === getLang() ? 'active' : ''}" data-lang="${l.meta.code}">
      <span class="lang-flag">${l.meta.flag}</span>
      <span class="lang-name">${escapeHtml(l.meta.nativeName)}</span>
      ${l.meta.code === getLang() ? '<span class="lang-check">✓</span>' : ''}
    </button>
  `).join('');
  $('#lang-modal').classList.add('show');

  list.querySelectorAll('.lang-option').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.lang;
      state.lang = code;
      recordEvent('buddy_lang_changed', { app_lang: code });
      save();
      applyI18n();
      renderHome();
      renderPeople();
      renderMeds();
      renderTopics();
      renderSafetyList();
      updateEmergencyLinks();
      $('#lang-modal').classList.remove('show');
      toast(langNativeName(code));
    });
  });
});

function langNativeName(code) {
  const m = TRANSLATIONS[code];
  return m ? m.meta.nativeName : code;
}

// ========== DEMAND VALIDATION ==========
function trackVisit() {
  const td = today();
  if (!state.visits.includes(td)) {
    state.visits.push(td);
    // Keep last 365 visits max
    if (state.visits.length > 365) state.visits = state.visits.slice(-365);
    save();
  }
}

function maybeShowFeedback() {
  const uniqueDays = state.visits.length;
  // Show after 2+ unique-day visits, only once per 30 days
  if (uniqueDays < 2) return;
  const last = state.feedback.length ? state.feedback[state.feedback.length - 1].date : null;
  const lastDate = last ? new Date(last) : null;
  const daysSince = lastDate ? (Date.now() - lastDate.getTime()) / 86400000 : 999;
  if (daysSince < 30) return;

  $('#feedback-modal').classList.add('show');
}

$('#fb-easy').addEventListener('click', () => {
  state.feedback.push({ date: new Date().toISOString(), rating: 'easy', text: '' });
  recordEvent('buddy_feedback', { rating: 'easy' });
  save();
  $('#feedback-modal').classList.remove('show');
  toast(t('feedback.easyThanks'));
});

$('#fb-hard').addEventListener('click', () => {
  $('#feedback-detail').style.display = 'block';
});

$('#fb-skip').addEventListener('click', () => {
  $('#feedback-modal').classList.remove('show');
});

$('#fb-send').addEventListener('click', () => {
  const text = $('#feedback-text').value.trim();
  state.feedback.push({ date: new Date().toISOString(), rating: 'hard', text });
  recordEvent('buddy_feedback', { rating: 'hard' });
  save();
  $('#feedback-text').value = '';
  $('#feedback-detail').style.display = 'none';
  $('#feedback-modal').classList.remove('show');
  toast(t('feedback.sent'));
});

// Close modals on backdrop click
['#modal', '#upgrade-modal', '#lang-modal', '#feedback-modal'].forEach(sel => {
  const el = $(sel);
  if (el) {
    el.addEventListener('click', (e) => {
      if (e.target === el && sel !== '#feedback-modal') el.classList.remove('show');
    });
  }
});

// ========== DISPLAY SIZE ==========
function applyDisplaySize(size) {
  const root = document.documentElement;
  const sizes = { comfortable: 17, large: 19, 'extra-large': 22 };
  root.style.setProperty('--base-font-size', (sizes[size] || 17) + 'px');
  document.body.classList.remove('size-comfortable', 'size-large', 'size-extra-large');
  document.body.classList.add('size-' + (size || 'comfortable'));
  state.displaySize = size || 'comfortable';
}

// ========== ONBOARDING WIZARD ==========
let onboardingStep = 1;
let onboardingChosenSize = null;

function initOnboarding() {
  if (!state.onboardingComplete) {
    // Show wizard on first load
    setTimeout(() => showOnboarding(), 600);
  }
  // Wire up wizard controls
  $$('.onboarding [data-next]').forEach(btn => btn.addEventListener('click', onboardingNext));
  $$('.onboarding [data-prev]').forEach(btn => btn.addEventListener('click', onboardingPrev));
  $$('.onboarding [data-skip]').forEach(btn => btn.addEventListener('click', onboardingSkip));
  $$('.onboarding [data-finish]').forEach(btn => btn.addEventListener('click', onboardingFinish));
  // Add buttons inside wizard reuse existing modal flow
  const addPersonBtn = $('#onboarding-add-person');
  if (addPersonBtn) addPersonBtn.addEventListener('click', () => openModal('person'));
  const addMedBtn = $('#onboarding-add-med');
  if (addMedBtn) addMedBtn.addEventListener('click', () => openModal('med'));
  // Size selection
  $$('.size-option').forEach(opt => {
    opt.addEventListener('click', () => {
      $$('.size-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      onboardingChosenSize = opt.dataset.size;
    });
  });
  // Re-open button on help screen
  const reopenBtn = $('#reopen-onboarding');
  if (reopenBtn) reopenBtn.addEventListener('click', () => {
    onboardingChosenSize = state.displaySize;
    showOnboarding();
  });
}

function showOnboarding() {
  $('#onboarding').classList.remove('hidden');
  setOnboardingStep(1);
  renderOnboardingLists();
  // Highlight current size if re-opening
  if (onboardingChosenSize) {
    const opt = $(`.size-option[data-size="${onboardingChosenSize}"]`);
    if (opt) opt.classList.add('selected');
  }
}

function hideOnboarding() {
  $('#onboarding').classList.add('hidden');
}

function setOnboardingStep(n) {
  onboardingStep = n;
  $$('.onboarding-step').forEach(s => {
    if (parseInt(s.dataset.step, 10) === n) s.classList.remove('hidden');
    else s.classList.add('hidden');
  });
  const total = 4;
  const pct = (n / total) * 100;
  const fill = $('#onboarding-fill');
  if (fill) fill.style.width = pct + '%';
  const txt = $('#onboarding-progress-text');
  if (txt) txt.textContent = t('onboarding.stepOf', { n, total });
  // Re-render lists for steps 2 & 3
  if (n === 2 || n === 3) renderOnboardingLists();
}

function onboardingNext() {
  if (onboardingStep < 4) setOnboardingStep(onboardingStep + 1);
}
function onboardingPrev() {
  if (onboardingStep > 1) setOnboardingStep(onboardingStep - 1);
}
function onboardingSkip() {
  state.onboardingComplete = true;
  save();
  hideOnboarding();
  toast(t('onboarding.toastSkip'));
}
function onboardingFinish() {
  const size = onboardingChosenSize || state.displaySize || 'comfortable';
  applyDisplaySize(size);
  state.displaySize = size;
  state.onboardingComplete = true;
  save();
  hideOnboarding();
  recordEvent('buddy_onboarding_complete', { app_lang: getLang() });
  toast(t('onboarding.toastDone'));
}

function renderOnboardingLists() {
  // People list
  const peopleList = $('#onboarding-people');
  if (peopleList) {
    if (state.people.length === 0) {
      peopleList.innerHTML = `<li class="empty">${escapeHtml(t('onboarding.people.empty'))}</li>`;
    } else {
      peopleList.innerHTML = state.people.map(p => `
        <li>
          <span><strong>${escapeHtml(p.name)}</strong>${p.relation ? ' <small>(' + escapeHtml(p.relation) + ')</small>' : ''}</span>
        </li>
      `).join('');
    }
  }
  // Meds list
  const medsList = $('#onboarding-meds');
  if (medsList) {
    if (state.meds.length === 0) {
      medsList.innerHTML = `<li class="empty">${escapeHtml(t('onboarding.meds.empty'))}</li>`;
    } else {
      medsList.innerHTML = state.meds.map(m => `
        <li>
          <span><strong>${escapeHtml(m.name)}</strong> <small>— ${escapeHtml(m.time || 'Anytime')}</small></span>
        </li>
      `).join('');
    }
  }
}

// ========== NOTES (PIN-PROTECTED) ==========
const NOTE_CATEGORIES = ['password', 'phone', 'address', 'other'];
let notePinEntry = '';
let pinChangeMode = false;   // true while choosing a replacement PIN

// A 4-digit PIN has ten thousand possibilities. Leaving it unguarded
// means anyone who picks up the phone can read a parent's passwords in a
// few minutes, so five wrong tries buys a short pause.
const PIN_MAX_ATTEMPTS = 5;
const PIN_LOCKOUT_MS = 30000;

function pinLockoutRemaining() {
  const until = state.pinLockoutUntil || 0;
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}

function pinAttemptsLeft() {
  return Math.max(0, PIN_MAX_ATTEMPTS - (state.pinAttempts || 0));
}

function initNotes() {
  // Re-render notes when navigating to the screen
  const notesScreen = $('[data-screen="notes"]');
  if (notesScreen) {
    const observer = new MutationObserver(() => {
      if (notesScreen.classList.contains('active')) showNotesScreen();
    });
    observer.observe(notesScreen, { attributes: true, attributeFilter: ['class'] });
  }
  // Lock button
  const lockBtn = $('#notes-lock');
  if (lockBtn) lockBtn.addEventListener('click', lockNotes);
  // Add note
  const addNoteBtn = $('#add-note');
  if (addNoteBtn) addNoteBtn.addEventListener('click', () => openNoteModal());
  // Change PIN - the notes stay, only the PIN is replaced.
  const changeBtn = $('#notes-change-pin');
  if (changeBtn) changeBtn.addEventListener('click', startPinChange);
  // Forgot PIN - the escape hatch. Without it a forgotten PIN meant the
  // notes were unreachable forever, and the only way out was clearing
  // site data, which took the medicines and contacts with it.
  const forgotBtn = $('#notes-pin-forgot');
  if (forgotBtn) forgotBtn.addEventListener('click', resetPinAndNotes);
  // Keyboard entry. The on-screen keypad is the only way in otherwise,
  // which locks out anyone using a physical keyboard, a stylus or a
  // screen reader.
  document.addEventListener('keydown', onPinKeydown);
}

function onPinKeydown(e) {
  const notesScreen = $('[data-screen="notes"]');
  if (!notesScreen || !notesScreen.classList.contains('active')) return;
  const modal = $('#modal');
  if (modal && modal.classList.contains('show')) return;
  const setup = $('#notes-pin-setup');
  const entry = $('#notes-pin-entry');
  let mode = null;
  if (setup && !setup.classList.contains('hidden')) mode = 'setup';
  else if (entry && !entry.classList.contains('hidden')) mode = 'entry';
  if (!mode) return;
  if (/^[0-9]$/.test(e.key)) {
    e.preventDefault();
    pinKeyPress(e.key, mode);
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    pinKeyPress('del', mode);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    pinKeyPress('clear', mode);
  }
}

function startPinChange() {
  pinChangeMode = true;
  setupStage = 'first';
  setupPin = '';
  setupPinConfirm = '';
  showPinSetup(t('notes.pinChangeTitle'));
}

function resetPinAndNotes() {
  if (!window.confirm(t('notes.pinResetBody'))) return;
  // The notes cannot be recovered without the PIN, so they go. Everything
  // else stays: medicines, contacts, alarms, the lot. Being locked out of
  // somebody's blood pressure medication list would be a far worse
  // outcome than losing a note.
  state.notes = [];
  state.notesPin = null;
  const list = $('#notes-list');
  if (list) list.innerHTML = '';   // do not leave the old notes in the DOM
  state.notesUnlocked = false;
  state.pinAttempts = 0;
  state.pinLockoutUntil = 0;
  save();
  toast(t('notes.pinResetDone'));
  showNotesScreen();
}

// Show the setup panel with a given heading. Used for the first-time
// setup and for changing an existing PIN.
function showPinSetup(heading) {
  const setup = $('#notes-pin-setup');
  if (!setup) return;
  setup.classList.remove('hidden');
  const lbl = $('#notes-pin-setup h3');
  if (lbl) lbl.textContent = heading || t('notes.pinSetTitle');
  const body = $('#notes-pin-setup p');
  if (body) body.textContent = t('notes.pinSetBody');
  buildPinPad('setup');
  renderPinDots('setup', '');
}

function showNotesScreen() {
  const setup = $('#notes-pin-setup');
  const entry = $('#notes-pin-entry');
  const unlocked = $('#notes-unlocked');

  // Hide all
  setup.classList.add('hidden');
  entry.classList.add('hidden');
  unlocked.classList.add('hidden');

  if (!state.notesPin) {
    // First time — set up PIN
    showPinSetup(t('notes.pinSetTitle'));
  } else if (!state.notesUnlocked) {
    // Returning — enter PIN
    entry.classList.remove('hidden');
    buildPinPad('entry');
    notePinEntry = '';
    renderPinDots('entry', notePinEntry);
    $('#notes-pin-error').classList.add('hidden');
  } else {
    // Unlocked — show notes
    unlocked.classList.remove('hidden');
    renderNotesList();
  }
}

// Simple PIN hashing (XOR with static key — not crypto-secure, fine for MVP demo)
const PIN_KEY = 'buddy-pin-2026';
function hashPin(pin) {
  let result = '';
  for (let i = 0; i < pin.length; i++) {
    result += String.fromCharCode(pin.charCodeAt(i) ^ PIN_KEY.charCodeAt(i % PIN_KEY.length));
  }
  return btoa(result);
}
function verifyPin(pin) {
  if (!state.notesPin) return false;
  return hashPin(pin) === state.notesPin;
}

function buildPinPad(mode) {
  const container = $(`#notes-pin-pad-${mode}`);
  if (!container) return;
  const keys = ['1','2','3','4','5','6','7','8','9','clear','0','del'];
  container.innerHTML = keys.map(k => {
    // The Clear button used to be a hardcoded "Clear" - the only English
    // string left in the app, sitting in the middle of the Chinese keypad.
    if (k === 'clear') return `<button class="pin-key action" data-action="clear" type="button" aria-label="${escapeHtml(t('notes.pinClear'))}">${escapeHtml(t('notes.pinClear'))}</button>`;
    if (k === 'del') return `<button class="pin-key action" data-action="del" type="button" aria-label="${escapeHtml(t('notes.pinDelete'))}">⌫</button>`;
    return `<button class="pin-key" data-digit="${k}" type="button">${k}</button>`;
  }).join('');
  container.onclick = (e) => {
    const digit = e.target.dataset.digit;
    const action = e.target.dataset.action;
    if (digit !== undefined) pinKeyPress(digit, mode);
    else if (action === 'del') pinKeyPress('del', mode);
    else if (action === 'clear') pinKeyPress('clear', mode);
  };
}

let setupPin = '';
let setupPinConfirm = '';
let setupStage = 'first'; // 'first' | 'confirm'

function pinKeyPress(key, mode) {
  if (mode === 'setup') {
    // Two stages: 'first' collects the PIN, 'confirm' collects it again.
    //
    // The second stage used to append to setupPin as well, so setupPinConfirm
    // was reset to '' and never received a single digit. The comparison
    // setupPin === setupPinConfirm could therefore never be true, and the
    // length guard (setupPin.length < 4) blocked the second entry as well.
    // The PIN could never be set, which meant the notes list was unreachable.
    const confirming = setupStage === 'confirm';
    const buf = confirming ? setupPinConfirm : setupPin;

    if (key === 'del') {
      if (confirming) setupPinConfirm = setupPinConfirm.slice(0, -1);
      else setupPin = setupPin.slice(0, -1);
      renderPinDots('setup', confirming ? setupPinConfirm : setupPin);
      return;
    }
    if (key === 'clear') {
      if (confirming) setupPinConfirm = '';
      else setupPin = '';
      renderPinDots('setup', confirming ? setupPinConfirm : setupPin);
      return;
    }
    if (buf.length < 4) {
      const next = buf + key;
      if (confirming) setupPinConfirm = next;
      else setupPin = next;
      renderPinDots('setup', next);
      if (next.length === 4) {
        if (!confirming) {
          // Move to the confirm stage.
          //
          // The first PIN stays in setupPin and the second entry is
          // collected into setupPinConfirm, which starts empty.
          //
          // Do NOT pre-fill setupPinConfirm with the first PIN. The
          // confirm buffer would then already be four characters long, the
          // buf.length < 4 guard would reject every keypress, and the
          // second entry could never be made - so the PIN could never be
          // set at all. That is exactly what commit 5db4349 did, and it
          // is why the PIN stopped working.
          setupStage = 'confirm';
          setupPinConfirm = '';
          setTimeout(() => {
            const lbl = $('#notes-pin-setup h3');
            if (lbl) lbl.textContent = t('notes.pinConfirmTitle');
            const body = $('#notes-pin-setup p');
            if (body) body.textContent = t('notes.pinConfirmBody');
            // Only clear the dots if the user has not started typing already
            if (!setupPinConfirm) renderPinDots('setup', '');
          }, 300);
        } else {
          // Verify match
          if (setupPin === setupPinConfirm) {
            state.notesPin = hashPin(setupPin);
            recordEvent('buddy_pin_set');
            state.notesUnlocked = true;
            save();
            pinChangeMode = false;
            toast(t('notes.pinSaved'));
            showNotesScreen();
            // Reset
            setupPin = '';
            setupPinConfirm = '';
            setupStage = 'first';
          } else {
            toast(t('notes.pinMismatch'));
            setupPin = '';
            setupPinConfirm = '';
            setupStage = 'first';
            // Reset labels
            const lbl = $('#notes-pin-setup h3');
            if (lbl) lbl.textContent = t('notes.pinSetTitle');
            const body = $('#notes-pin-setup p');
            if (body) body.textContent = t('notes.pinSetBody');
            renderPinDots('setup', '');
          }
        }
      }
    }
  } else if (mode === 'entry') {
    // During the pause after too many wrong tries, the keypad does nothing.
    const wait = pinLockoutRemaining();
    if (wait > 0) {
      toast(t('notes.pinTooMany', { count: wait }));
      return;
    }
    if (key === 'del') { notePinEntry = notePinEntry.slice(0, -1); renderPinDots('entry', notePinEntry); return; }
    if (key === 'clear') { notePinEntry = ''; renderPinDots('entry', notePinEntry); return; }
    if (notePinEntry.length < 4) {
      notePinEntry += key;
      renderPinDots('entry', notePinEntry);
      if (notePinEntry.length === 4) {
        if (verifyPin(notePinEntry)) {
          state.notesUnlocked = true;
          state.pinAttempts = 0;
          state.pinLockoutUntil = 0;
          notePinEntry = '';
          $('#notes-pin-error').classList.add('hidden');
          showNotesScreen();
        } else {
          state.pinAttempts = (state.pinAttempts || 0) + 1;
          let msg = t('notes.pinError');
          if (state.pinAttempts >= PIN_MAX_ATTEMPTS) {
            state.pinLockoutUntil = Date.now() + PIN_LOCKOUT_MS;
            state.pinAttempts = 0;
            msg = t('notes.pinTooMany', { count: Math.ceil(PIN_LOCKOUT_MS / 1000) });
          } else {
            msg = t('notes.pinTriesLeft', { count: pinAttemptsLeft() });
          }
          save();
          const err = $('#notes-pin-error');
          if (err) err.textContent = msg;
          $('#notes-pin-error').classList.remove('hidden');
          notePinEntry = '';
          setTimeout(() => renderPinDots('entry', ''), 300);
        }
      }
    }
  }
}

function renderPinDots(mode, value) {
  const container = $(`#notes-pin-display-${mode}`);
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement('div');
    dot.className = 'pin-dot' + (i < value.length ? ' filled' : '');
    container.appendChild(dot);
  }
}

function lockNotes() {
  state.notesUnlocked = false;
  notePinEntry = '';
  state.pinAttempts = 0;
  state.pinLockoutUntil = 0;
  save();
  showNotesScreen();
}

function renderNotesList() {
  const list = $('#notes-list');
  if (!list) return;
  if (!state.notes || state.notes.length === 0) {
    list.innerHTML = `
      <li class="notes-empty">
        <div class="big-icon">📝</div>
        <div>${escapeHtml(t('notes.empty'))}</div>
      </li>
    `;
    return;
  }
  list.innerHTML = state.notes.map(n => {
    const cat = NOTE_CATEGORIES.includes(n.category) ? n.category : 'other';
    return `
      <li class="list-item note-item" data-id="${n.id}">
        <div>
          <strong>${escapeHtml(n.title)}</strong>
          <span class="note-category-tag note-category-${cat}">${escapeHtml(t('notes.cat.' + cat))}</span>
          <div class="note-content">${escapeHtml(n.content)}</div>
          <div class="note-actions">
            <button class="copy" data-action="copy" data-id="${n.id}">📋 ${escapeHtml(t('notes.copy'))}</button>
            <button data-action="edit" data-id="${n.id}">✏️ ${escapeHtml(t('notes.edit'))}</button>
            <button class="delete" data-action="delete" data-id="${n.id}">🗑️ ${escapeHtml(t('notes.delete'))}</button>
          </div>
        </div>
      </li>
    `;
  }).join('');
  // Wire up note action buttons
  list.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const note = state.notes.find(n => n.id === id);
      if (!note) return;
      if (action === 'copy') {
        try {
          navigator.clipboard.writeText(note.content).then(() => {
            toast(t('notes.copied'));
          }).catch(() => {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = note.content;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); toast(t('notes.copied')); }
            catch (e) { toast(t('notes.copyFailed')); }
            document.body.removeChild(ta);
          });
        } catch (e) { toast(t('notes.copyFailed')); }
      } else if (action === 'edit') {
        openNoteModal(note);
      } else if (action === 'delete') {
        if (confirm(t('notes.confirmDelete'))) {
          state.notes = state.notes.filter(n => n.id !== id);
          save();
          renderNotesList();
          toast(t('notes.deleted'));
        }
      }
    });
  });
}

function openNoteModal(existing) {
  const title = $('#modal-title');
  const body = $('#modal-body');
  const isEdit = !!existing;
  title.textContent = isEdit ? t('notes.editTitle') : t('notes.addTitle');
  const currentCat = existing ? existing.category : 'other';
  body.innerHTML = `
    <label class="modal-label">${escapeHtml(t('form.title'))}</label>
    <input type="text" id="n-title" placeholder="${escapeHtml(t('form.placeholderNoteTitle'))}" value="${existing ? escapeHtml(existing.title) : ''}" autofocus />
    <label class="modal-label">${escapeHtml(t('form.content'))}</label>
    <textarea id="n-content" rows="3" placeholder="${escapeHtml(t('form.placeholderNoteContent'))}" style="width:100%;padding:.6rem;border:1.5px solid var(--border);border-radius:8px;font-family:inherit;font-size:1rem;">${existing ? escapeHtml(existing.content) : ''}</textarea>
    <label class="modal-label">${escapeHtml(t('form.category'))}</label>
    <div class="category-selector" id="n-category">
      ${NOTE_CATEGORIES.map(c => `
        <button type="button" class="category-option ${c === currentCat ? 'selected' : ''}" data-cat="${c}">
          ${escapeHtml(t('notes.cat.' + c))}
        </button>
      `).join('')}
    </div>
  `;
  // Wire category selection
  body.querySelectorAll('.category-option').forEach(btn => {
    btn.addEventListener('click', () => {
      body.querySelectorAll('.category-option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });
  // Override save behavior for note mode
  modalMode = 'note';
  modalEditing = existing || null;
  $('#modal').classList.add('show');
  setTimeout(() => $('#n-title').focus(), 50);
}

let modalEditing = null;

// ========== USAGE COUNTS ==========
// Buddy counts how the app is used, cookieless and without sending any
// personal data — see analytics.js. This wrapper exists so the rest of the
// app can record a step without caring whether that module loaded.
function recordEvent(name, params) {
  try {
    if (window.BuddyAnalytics && typeof window.BuddyAnalytics.track === 'function') {
      window.BuddyAnalytics.track(name, params);
    }
  } catch (e) {
    // Measurement must never be able to break the app.
  }
}

// ========== INIT ==========
load();
applyI18n();
applyDisplaySize(state.displaySize || 'comfortable');
renderHome();
renderPeople();
renderMeds();
renderTopics();
renderSafetyList();
updateEmergencyLinks();
trackVisit();
initOnboarding();
initNotes();
rescheduleAllMedAlarms();

// ========== PRIVACY NOTE + USAGE COUNTS ==========
// The footer says plainly that the app is counted, and the person can
// switch it off. Nothing is sent at all once it is off.
(function initPrivacyNote() {
  const toggle = $('#analytics-toggle');
  if (toggle && window.BuddyAnalytics) {
    toggle.checked = window.BuddyAnalytics.optedIn();
    toggle.addEventListener('change', () => {
      window.BuddyAnalytics.setOptIn(toggle.checked);
    });
  }
  if (window.BuddyAnalytics) {
    window.BuddyAnalytics.load();
    recordEvent('buddy_open', {
      app_lang: getLang(),
      display_size: state.displaySize,
      returning: state.visits.length > 1
    });
  }
  const warn = $('#storage-warn');
  if (warn) {
    // If the browser is blocking storage, or the last write failed, the
    // person is losing their changes and has to be told.
    updateStorageWarning();
  }
})();

// Re-render check-in status periodically
setInterval(renderHome, 60 * 1000);

// Show feedback prompt after a beat (so first visit isn't interrupted)
setTimeout(maybeShowFeedback, 5000);