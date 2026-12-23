// Buddy — scam checker test suite (JSDOM)
//
// Run:  node scripts/test-buddy-scam.js
//
// The scam checker is the tile with the highest stakes in the whole app: it
// tells an elderly user whether a message trying to steal their money is
// safe. Two failure modes matter, and both are silent:
//
//   FALSE NEGATIVE. The checker reads a scam in Finnish and says
//   "✅ I don't see the usual warning signs". That is the worst thing this
//   screen can say. The first version of the checker had one set of English
//   regexes for all seven languages, so it did exactly this.
//
//   FALSE POSITIVE. The checker flags "the dentist moved your appointment to
//   24 hours from now" as a scam. A tool that cries wolf on your own
//   daughter's message gets ignored, and then it cannot do its job either.
//
// Neither shows up in a browser console. Both are checked here.

const fs = require('fs');
const path = require('path');
let JSDOM;
for (const candidate of ['jsdom', '/workspace/buddy-test/node_modules/jsdom']) {
  try { ({ JSDOM } = require(candidate)); break; } catch (e) { /* try next */ }
}
if (!JSDOM) {
  console.error('\n  jsdom is not installed. Run:  npm i jsdom\n');
  process.exit(2);
}

const BUDDY_DIR = path.join(__dirname, '..', 'static', 'buddy');

const html = fs.readFileSync(path.join(BUDDY_DIR, 'index.html'), 'utf-8');
const i18n = fs.readFileSync(path.join(BUDDY_DIR, 'i18n.js'), 'utf-8');
const patterns = fs.readFileSync(path.join(BUDDY_DIR, 'scam-patterns.js'), 'utf-8');
const app = fs.readFileSync(path.join(BUDDY_DIR, 'app.js'), 'utf-8');

const dom = new JSDOM(html, {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'http://localhost/buddy/'
});

const errors = [];
const warnings = [];
const passed = [];

try {
  dom.window.eval(i18n);
  dom.window.eval(patterns);
  // Expose the state the same way the other Buddy suites do, so the tests
  // can put the app into a specific language.
  dom.window.eval(app + '\n;window.__buddy = { get state() { return state; }, save: save };');
} catch (e) {
  console.error(`\n  app failed to evaluate: ${e.message}\n`);
  process.exit(1);
}

const w = dom.window;

// checkScam returns { level, msg, score, lang }. The level is what the user
// sees: ok / maybe / warn / danger.
function check(text, lang) {
  w.eval(`window.__buddy.state.lang = ${JSON.stringify(lang || 'en')}`);
  return JSON.parse(w.eval(`JSON.stringify(checkScam(${JSON.stringify(text)}))`));
}

// --- 1. Every language must catch a scam in that language ------------------
const SCAMS = [
  ['en', 'URGENT: Your account has been suspended. Verify your identity at this link and update your payment details immediately.'],
  ['es', 'URGENTE: su cuenta ha sido suspendida. Confirme su identidad de inmediato y actualice sus datos de pago en este enlace.'],
  ['fr', 'URGENT : votre compte a été suspendu. Confirmez votre identité et mettez à jour vos informations de paiement.'],
  ['de', 'DRINGEND: Ihr Konto wurde gesperrt. Bestätigen Sie sofort Ihre Identität und aktualisieren Sie Ihre Zahlungsdaten.'],
  ['pt', 'URGENTE: sua conta foi suspensa. Confirme sua identidade imediatamente e atualize seus dados de pagamento.'],
  ['zh', '紧急通知：您的账户已被冻结。请立即验证您的身份并更新您的付款信息。'],
  ['fi', 'KIIREELLINEN: Tilisi on suljettu. Vahvista heti henkilöllisyytesi ja päivitä maksutiedotasi.']
];

console.log('=== Scam detection per language ===\n');

for (const [lang, text] of SCAMS) {
  const r = check(text, lang);
  if (r.level === 'ok' || r.level === 'neutral') {
    errors.push(`[${lang}] a scam in ${lang} was NOT detected (level=${r.level})`);
  } else if (r.score < 2) {
    errors.push(`[${lang}] a scam in ${lang} scored only ${r.score} — too weak to warn`);
  } else {
    passed.push(`[${lang}] scam detected, level=${r.level}, score=${r.score}`);
  }
}

// --- 2. Ordinary messages must NOT be flagged ------------------------------
console.log('\n=== Benign messages ===\n');

const BENIGN = [
  ['appointment moved', 'en', 'Hi Mum, the dentist moved your appointment to 24 hours from now. Can you bring the letter?'],
  ['social security mentioned', 'en', 'Reminder: your social security number is not required for this appointment, only your date of birth.'],
  ['delivery notice', 'en', 'Your Amazon order has shipped. It will arrive in 2 days. Thanks for shopping with us.'],
  ['clinic results', 'en', 'The clinic says your blood test results are ready. You can view them in your NHS account.'],
  ['weather', 'en', 'It is going to rain tomorrow in Turku. Take an umbrella.'],
  ['grandparent reply', 'en', 'Hi Gran, I am fine. The car needed new brakes but it is fixed now. See you Sunday.'],
  ['spanish family message', 'es', 'Hola mamá, el dentista ha cambiado la cita para mañana a las diez. ¿Puedes traer la carta?'],
  ['german family message', 'de', 'Hallo Oma, der Zahnarzt hat den Termin auf morgen verschoben. Kannst du den Brief mitbringen?'],
  ['finnish family message', 'fi', 'Hei mamma, hammaslääkäri siirsi ajan huomiseksi. Voitko tuoda kirjeen?'],
  ['chinese family message', 'zh', '妈妈你好，牙医把预约改到了明天上午十点。你能把那张纸带来吗？'],
  ['portuguese family message', 'pt', 'Oi mãe, o dentista mudou a consulta para amanhã às dez. Pode trazer a carta?'],
  ['french family message', 'fr', 'Bonjour maman, le dentiste a déplacé le rendez-vous à demain dix heures. Peux-tu apporter la lettre ?']
];

for (const [label, lang, text] of BENIGN) {
  const r = check(text, lang);
  if (r.level === 'warn' || r.level === 'danger') {
    errors.push(`benign message "${label}" was flagged as ${r.level} (score=${r.score})`);
  } else if (r.level === 'maybe') {
    warnings.push(`benign message "${label}" got a soft "maybe" (score=${r.score})`);
  } else {
    passed.push(`benign "${label}" → ok`);
  }
}

// --- 3. Real requests for secrets must be caught ---------------------------
console.log('\n=== Secret requests ===\n');

const SECRETS = [
  ['password request', 'Please send me your password so I can log in to the account for you.'],
  ['verification code', 'Your verification code is 839104. Give it to the agent on the phone.'],
  ['bank details', 'Confirm your bank account number and routing number immediately.'],
  ['fake company refund', 'Your Amazon account has a refund of 349.99 waiting. Click here to claim it.']
];

for (const [label, text] of SECRETS) {
  const r = check(text, 'en');
  if (r.level === 'ok' || r.level === 'neutral') {
    errors.push(`secret request "${label}" was NOT detected`);
  } else {
    passed.push(`secret "${label}" detected, level=${r.level}`);
  }
}

// --- 4. A scam in one language, checked in another -------------------------
// A parent who reads two languages may paste either. The checker should
// still catch it rather than saying "no warning signs".
console.log('\n=== Cross-language fallback ===\n');

const r = check('URGENT: Your account has been suspended. Verify your identity and update your payment details immediately.', 'fi');
if (r.level === 'ok' || r.level === 'neutral') {
  errors.push('an English scam pasted while the app was in Finnish was NOT detected');
} else {
  passed.push(`English scam caught from a Finnish app, level=${r.level}, lang=${r.lang}`);
}

// The hard case: a scam in one language that also contains a link.
//
// Nearly every scam has a link in it, and a link is a signal in every
// language. The first version only looked at the other languages when
// the app's own language found nothing at all, so the link was enough
// to stop the search: the German words were never read, the result was
// a warning instead of an alarm, and the note said it had looked in
// English. Found on the deployed site, in a real browser, with a real
// German scam.
const germanScam = check(
  'Hallo Mama, ich brauche dringend deine Hilfe. Deine Bank hat dein Konto gesperrt. ' +
  'Klicke hier und gib deine Kreditkartennummer ein: http://tinyurl.com/abc123',
  'en'
);
if (germanScam.level !== 'danger') {
  errors.push(`a German scam with a link scored ${germanScam.level} instead of danger (score ${germanScam.score})`);
} else {
  passed.push(`German scam with a link scored on its German words, level=${germanScam.level}, lang=${germanScam.lang}`);
}
if (germanScam.lang !== 'de') {
  errors.push(`the German scam was reported as being read in ${germanScam.lang}, not German`);
} else {
  passed.push('the app names the language it actually read');
}

// --- 5. Shorteners and shouting -------------------------------------------
console.log('\n=== Shape signals ===\n');

const shortener = check('Your parcel is waiting. Collect it here: bit.ly/3xQm2p today only!', 'en');
if (shortener.level === 'ok') errors.push('a shortened tracking link was not detected');
else passed.push(`shortened link detected, level=${shortener.level}`);

const shouting = check('CONGRATULATIONS YOU HAVE WON A PRIZE CLAIM IT NOW', 'en');
if (shouting.level === 'ok') errors.push('a wall of capitals was not detected');
else passed.push(`shouting detected, level=${shouting.level}`);

// --- 6. Every language must have pattern data ------------------------------
console.log('\n=== Pattern coverage ===\n');

// The pattern labels are looked up with a template string
// (`scamPatterns.${label}`), so the translation checker cannot see them —
// it only scans for literal t('...') calls. A missing label would render
// as the raw key "scamPatterns.shortener" in the middle of a warning.
// Check every label the app can produce, in every language.
const rawLabels = w.eval(`(function () {
  const out = [];
  for (const lang of SCAM_LANGS) {
    const labels = Object.keys(SCAM_WORDS[lang] || {});
    labels.push('shortener', 'shouting');
    for (const label of labels) {
      const text = t('scamPatterns.' + label);
      if (!text || text === 'scamPatterns.' + label) {
        out.push(lang + ':' + label);
      }
    }
  }
  return out.join(', ');
})()`);
if (rawLabels) errors.push(`pattern labels with no translation: ${rawLabels}`);
else passed.push('every scam pattern label translates in every language');

// The messages the checker can return must exist in every language too.
const rawMessages = w.eval(`(function () {
  const out = [];
  for (const lang of SCAM_LANGS) {
    for (const key of ['safety.clean', 'safety.maybe', 'safety.risky', 'safety.danger', 'safety.languageNote', 'safety.tooShort']) {
      const text = t(key);
      if (!text || text === key) out.push(lang + ':' + key);
    }
  }
  return out.join(', ');
})()`);
if (rawMessages) errors.push(`scam messages with no translation: ${rawMessages}`);
else passed.push('every scam result message translates in every language');

const missing = w.eval(`(function () {
  const out = [];
  for (const lang of SCAM_LANGS) {
    if (!SCAM_WORDS[lang]) { out.push(lang + ': no word list'); continue; }
    if (!SCAM_DEMANDS[lang]) { out.push(lang + ': no demand list'); continue; }
    if (!SCAM_PAIRS[lang]) { out.push(lang + ': no pair list'); continue; }
    for (const signal of ['urgency','payment','authority','verify','link','prize','threat','sensitive']) {
      if (!SCAM_WORDS[lang][signal] || !SCAM_WORDS[lang][signal].length) {
        out.push(lang + ': missing ' + signal);
      }
    }
  }
  return out.join(', ');
})()`);
if (missing) errors.push(`pattern coverage gaps: ${missing}`);
else passed.push('all 7 languages have a full pattern set');

// Every language in TRANSLATIONS needs a pattern set, or that language
// falls back to English patterns — which is the bug this file exists to fix.
const untranslated = w.eval(`(function () {
  const out = [];
  for (const code of Object.keys(TRANSLATIONS)) {
    if (!SCAM_WORDS[code]) out.push(code);
  }
  return out.join(', ');
})()`);
if (untranslated) {
  errors.push(`these languages have no scam patterns and would fall back to English: ${untranslated}`);
} else {
  passed.push('every translated language has its own scam patterns');
}

// --- RESULTS ---
console.log('\n=== RESULTS ===\n');
console.log(`PASSED (${passed.length}):`);
passed.forEach(p => console.log(`  ✓ ${p}`));

console.log(`\nWARNINGS (${warnings.length}):`);
warnings.forEach(wm => console.log(`  ⚠ ${wm}`));

console.log(`\nERRORS (${errors.length}):`);
errors.forEach(e => console.log(`  ✗ ${e}`));

console.log(`\n=== Summary: ${passed.length} passed, ${warnings.length} warnings, ${errors.length} errors ===`);
process.exit(errors.length > 0 ? 1 : 0);
