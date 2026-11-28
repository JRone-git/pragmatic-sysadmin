// Buddy — usage-count test suite (JSDOM)
//
// Run:  node scripts/test-buddy-analytics.js
//
// Buddy counts how the app is used so it can be made better. It says so
// in the footer, in plain words, next to a switch, and the switch has to
// mean what it says.
//
// It did not. The module-level flag started as true on every page load,
// so the stored preference was never read back: a person who had turned
// the counting off still got counted until the tab was closed and
// reopened. A promise the app makes in plain words has to be enforced by
// a test, because nobody is reading the code to check.
//
// The other thing checked here is that nothing personal is sent. Buddy's
// promise is that contacts, medicines and notes stay on the phone, and a
// counter that quietly carried a name would break it.

const { boot, report } = require('./buddy-harness');

const errors = [];
const warnings = [];
const passed = [];

const GA_ID = 'G-EKQ0LBDH9Z';

// --- 1. The switch has to actually switch it off ---------------------------
console.log('=== The usage-count switch ===\n');

{
  // Opted out, then a fresh page load.
  const { w } = boot({ extra: { 'buddy-analytics-optin': 'off' } });
  const state = JSON.parse(w.eval(`JSON.stringify({
    tag: !!document.querySelector('script[src*="googletagmanager"]'),
    disabled: window['ga-disable-${GA_ID}'] === true,
    gtag: typeof window.gtag
  })`));
  if (state.tag) errors.push('the counting switch was off but the tracker was still loaded');
  else passed.push('with the switch off, no tracker is loaded at all');
  if (!state.disabled) errors.push('with the switch off, the disable flag was not set');
  else passed.push('with the switch off, the disable flag is set');
}

// Opted in, then a fresh page load.
{
  const { w } = boot({ extra: { 'buddy-analytics-optin': 'on' } });
  const state = JSON.parse(w.eval(`JSON.stringify({
    tag: !!document.querySelector('script[src*="googletagmanager"]'),
    disabled: window['ga-disable-${GA_ID}'] === true
  })`));
  if (!state.tag) errors.push('with the switch on, the tracker was never loaded');
  else passed.push('with the switch on, the tracker loads');
  if (state.disabled) errors.push('with the switch on, the disable flag was still set');
}

// --- 2. Turning it off mid-session must stop the counting ------------------
console.log('\n=== Turning it off while the app is open ===\n');

{
  const { w } = boot({ extra: { 'buddy-analytics-optin': 'on' } });
  const result = w.eval(`(function () {
    const toggle = document.querySelector('#analytics-toggle');
    if (!toggle) return 'no-toggle';
    toggle.checked = false;
    toggle.dispatchEvent(new window.Event('change'));
    return JSON.stringify({
      stored: localStorage.getItem('buddy-analytics-optin'),
      disabled: window['ga-disable-${GA_ID}'] === true
    });
  })()`);
  if (result === 'no-toggle') {
    errors.push('there is no switch in the footer for the person to turn the counting off');
  } else {
    const got = JSON.parse(result);
    if (got.stored !== 'off') errors.push(`the switch did not record the choice (stored: ${got.stored})`);
    else passed.push('the switch records the choice, so it survives a reload');
    if (!got.disabled) errors.push('the switch did not disable the tracker');
    else passed.push('the switch disables the tracker straight away');
  }
}

// --- 3. Nothing personal may be sent ---------------------------------------
console.log('\n=== What leaves the phone ===\n');

{
  const { w } = boot({ extra: { 'buddy-analytics-optin': 'on' } });
  // Put something personal in the app, then record an event, then look at
  // everything the app has queued for the tracker.
  const leaked = w.eval(`(function () {
    const s = window.__buddy.state;
    s.people.push({ id: 'p-secret', name: 'Anna Schmidt', phone: '+49 170 5551234', relation: 'Daughter' });
    s.meds.push({ id: 'm-secret', name: 'Secret medicine name', time: 'Morning', notes: 'private note' });
    s.notes.push({ id: 'n-secret', title: 'Bank code 1234', content: 'the pin is 4711' });
    s.emails.push('someone@example.com');
    window.__buddy.save();
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'buddy_test', { app_lang: 'en' });
    }
    const queued = JSON.stringify(window.dataLayer || []);
    return JSON.stringify({
      queued: queued,
      found: ['Anna Schmidt', '5551234', 'Secret medicine name', 'private note',
              'Bank code', 'the pin is', 'someone@example.com'].filter(x => queued.indexOf(x) !== -1)
    });
  })()`);
  const got = JSON.parse(leaked);
  if (got.found.length) {
    errors.push(`personal data was queued for the tracker: ${got.found.join(', ')}`);
  } else {
    passed.push('nothing personal is queued for the tracker');
  }
}

report(passed, warnings, errors);
