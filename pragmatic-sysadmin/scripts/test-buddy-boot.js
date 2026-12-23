// Buddy — boot-failure test suite (JSDOM)
//
// Run:  node scripts/test-buddy-boot.js
//
// Buddy used to merge whatever it found in localStorage straight into the
// live state object, with no validation:
//
//     const saved = localStorage.getItem(KEY);
//     if (saved) { Object.assign(state, JSON.parse(saved)); }
//
// Six of seventeen malformed states crashed the app on load — one null in
// the wrong field and the user got a blank screen with no error to report.
// The worst case was storage itself: localStorage throws when a browser
// profile blocks it, and the very first call was at boot, so the app never
// started at all.
//
// Nothing about this shows up in a browser console, and nothing about it
// was in the build. This suite is the guard.

const { boot, visitScreens, report } = require('./buddy-harness');

const errors = [];
const warnings = [];
const passed = [];

// --- 1. Every shape of saved state must boot -------------------------------
console.log('=== Malformed saved state ===\n');

const SCENARIOS = [
  { name: 'clean first run', stored: null },
  { name: 'stored people: null', stored: JSON.stringify({ people: null }) },
  { name: 'stored meds: null', stored: JSON.stringify({ meds: null }) },
  { name: 'stored notes: null', stored: JSON.stringify({ notes: null }) },
  { name: 'stored visits: null', stored: JSON.stringify({ visits: null }) },
  { name: 'stored takenToday: null', stored: JSON.stringify({ takenToday: null }) },
  { name: 'stored emails: null', stored: JSON.stringify({ emails: null }) },
  { name: 'stored feedback: null', stored: JSON.stringify({ feedback: null }) },
  { name: 'stored medAlarmTimers: null', stored: JSON.stringify({ medAlarmTimers: null }) },
  { name: 'stored people is a string', stored: JSON.stringify({ people: 'nope' }) },
  { name: 'stored meds is an object', stored: JSON.stringify({ meds: { a: 1 } }) },
  { name: 'stored lang is a number', stored: JSON.stringify({ lang: 123 }) },
  { name: 'stored lang is not a language', stored: JSON.stringify({ lang: 'xx' }) },
  { name: 'stored displaySize is invalid', stored: JSON.stringify({ displaySize: 'gigantic' }) },
  { name: 'stored state is a JSON string', stored: '"hello"' },
  { name: 'stored state is a JSON array', stored: '[1,2,3]' },
  { name: 'corrupt JSON', stored: '{not json' },
  { name: 'empty object', stored: '{}' },
  {
    name: 'v1 shape: people + meds only',
    stored: JSON.stringify({
      people: [{ id: 'p1', name: 'A', phone: '1', relation: 'x' }],
      meds: [{ id: 'm1', name: 'B', time: 'Morning', notes: '' }]
    })
  }
];

for (const s of SCENARIOS) {
  const { w, bootErrors } = boot({ stored: s.stored });
  const screens = visitScreens(w);

  if (bootErrors.length) {
    errors.push(`[${s.name}] boot threw: ${bootErrors[0]}`);
  } else {
    const broken = screens.filter(x => !x.ok);
    if (broken.length) {
      errors.push(`[${s.name}] screen(s) threw: ${broken.map(x => x.screen).join(', ')}`);
    } else {
      passed.push(`[${s.name}] boots and every screen renders`);
    }
  }
}

// --- 2. The state must be the right shape after a malformed boot -----------
console.log('\n=== State shape after a bad boot ===\n');

{
  const { w } = boot({ stored: JSON.stringify({ people: null, meds: 'x', notes: 7, visits: null, takenToday: null, emails: null, displaySize: 'gigantic' }) });
  const shape = w.eval(`(function () {
    const s = window.__buddy.state;
    return JSON.stringify({
      people: Array.isArray(s.people),
      meds: Array.isArray(s.meds),
      notes: Array.isArray(s.notes),
      visits: Array.isArray(s.visits),
      emails: Array.isArray(s.emails),
      takenToday: typeof s.takenToday === 'object' && !Array.isArray(s.takenToday),
      displaySize: s.displaySize,
      lang: s.lang
    });
  })()`);
  const got = JSON.parse(shape);
  const ok = got.people && got.meds && got.notes && got.visits && got.emails &&
    got.takenToday && got.displaySize === 'comfortable';
  if (!ok) {
    errors.push(`a malformed state was not coerced back into shape: ${shape}`);
  } else {
    passed.push('every field is coerced back to its expected type');
  }
}

// --- 3. A good state must survive a reload ---------------------------------
console.log('\n=== A good state survives ===\n');

{
  const good = JSON.stringify({
    people: [{ id: 'p1', name: 'Daughter', phone: '555', relation: 'Family' }],
    meds: [{ id: 'm1', name: 'Pill', time: 'Morning', notes: '' }],
    lang: 'fi',
    onboardingComplete: true
  });
  const { w } = boot({ stored: good });
  const kept = JSON.parse(w.eval(`(function () {
    const s = window.__buddy.state;
    return JSON.stringify({ people: s.people.length, name: s.people[0] ? s.people[0].name : null, meds: s.meds.length, lang: s.lang, onboarding: s.onboardingComplete });
  })()`));
  if (kept.people !== 1 || kept.name !== 'Daughter' || kept.meds !== 1 || kept.lang !== 'fi' || kept.onboarding !== true) {
    errors.push(`a valid state was damaged on load: ${JSON.stringify(kept)}`);
  } else {
    passed.push('contacts, medicines, language and onboarding survive a reload');
  }
}

// --- 4. Storage that throws must not stop the app --------------------------
console.log('\n=== Storage blocked ===\n');

{
  const { w, bootErrors } = boot({ storageThrows: true });
  if (bootErrors.length) {
    errors.push(`the app did not boot with storage blocked: ${bootErrors[0]}`);
  } else {
    const screens = visitScreens(w);
    const broken = screens.filter(x => !x.ok);
    if (broken.length) {
      errors.push(`with storage blocked, screen(s) threw: ${broken.map(x => x.screen).join(', ')}`);
    } else {
      passed.push('the app boots and works with storage blocked');
    }
    // And saving must not throw either.
    try {
      w.eval('window.__buddy.save()');
      passed.push('saving with storage blocked does not throw');
    } catch (e) {
      errors.push(`saving with storage blocked threw: ${e.message}`);
    }
    // And the person is told.
    const warned = w.eval(`(function () {
      const el = document.querySelector('#storage-warn');
      return el ? !el.classList.contains('hidden') : false;
    })()`);
    if (warned) passed.push('the app tells the person that it cannot save');
    else errors.push('the app does not tell the person that storage is blocked');
  }
}

// --- 5. A write that fails must not look like a write that worked ----------
console.log('\n=== A failed write ===\n');

{
  // The app boots normally, and then a write fails.
  const { w, restoreStorage } = boot({ stored: null, failWrites: true });

  const threw = w.eval(`(function () {
    try { window.__buddy.save(); return 'no-throw'; }
    catch (e) { return 'threw'; }
  })()`);
  if (threw === 'threw') errors.push('a failed write propagated out of save()');
  else passed.push('a failed write is caught, not thrown at the user');

  // Proof the write really failed. The old version of this test replaced
  // localStorage.setItem, which jsdom silently ignores - so the write
  // succeeded and the test proved nothing at all.
  const actuallyFailed = w.eval(`(function () {
    try { localStorage.setItem('probe-key', '1'); return 'wrote'; }
    catch (e) { return 'refused'; }
  })()`);
  if (actuallyFailed !== 'refused') {
    errors.push('the failed-write test did not actually fail a write - it proves nothing');
  } else {
    passed.push('the failed-write scenario really does refuse a write');
  }

  // And the person has to be told that the change did not stick.
  //
  // This one was easy to get wrong: the warning was decided once at boot,
  // so a write that failed an hour into the session - a full disk, or a
  // policy that switched storage off - changed nothing on screen. The
  // person would have gone on believing their notes were saved.
  const warned = w.eval(`(function () {
    const el = document.querySelector('#storage-warn');
    return el ? !el.classList.contains('hidden') : false;
  })()`);
  if (warned) passed.push('a failed write tells the person their change did not stick');
  else errors.push('a failed write is silent - the person is not told their change was lost');

  // And it must go away again once saving works, so the warning never
  // becomes noise that a person learns to ignore.
  if (restoreStorage) {
    restoreStorage();
    w.eval(`window.__buddy.save()`);
    const cleared = w.eval(`(function () {
      const el = document.querySelector('#storage-warn');
      return el ? el.classList.contains('hidden') : false;
    })()`);
    if (cleared) passed.push('the warning clears again once saving works');
    else errors.push('the storage warning stays on after a successful save');
  }
}

report(passed, warnings, errors);
