// Shared harness for the Buddy JSDOM suites.
//
// Buddy is a static app: a folder of plain files with no build step. That
// means a test can boot the real thing - the same index.html, the same
// i18n.js, the same app.js - in JSDOM, with a chosen saved state, and
// then poke at it.
//
// The one thing to know here: `w.eval()` does not carry `const` and `let`
// between calls. Each script ends with `window.X = X` so the next file can
// find it, and the app is evaluated with its test hooks appended in the
// same call.

const fs = require('fs');
const path = require('path');

let JSDOM, VirtualConsole;
for (const candidate of ['jsdom', '/workspace/buddy-test/node_modules/jsdom']) {
  try {
    const mod = require(candidate);
    ({ JSDOM, VirtualConsole } = mod);
    break;
  } catch (e) { /* try next */ }
}
if (!JSDOM) {
  console.error('\n  jsdom is not installed. Run:  npm i jsdom\n');
  process.exit(2);
}

const BUDDY_DIR = path.join(__dirname, '..', 'static', 'buddy');

function read(name) {
  return fs.readFileSync(path.join(BUDDY_DIR, name), 'utf-8');
}

// Boots the app the way index.html does, with a given stored state (or a
// storage implementation that throws, or one that refuses to write), and
// reports what happened.
//
// `failWrites` installs a storage that reads normally but refuses to
// write, the way a full disk or a policy does. It is installed AFTER the
// app has booted, so the boot itself still succeeds - that is the whole
// point of the scenario: the app starts fine and then, an hour later,
// cannot save.
//
// Note: you cannot fake this by assigning `localStorage.setItem = fn`.
// jsdom's Storage is a Proxy whose named-property setter treats any
// assignment as a key/value write, so the override is silently swallowed
// and the write succeeds. A test that claims to prove a failed write is
// caught must actually make the write fail, so the whole localStorage
// object is replaced instead.
function boot({ stored = null, storageThrows = false, failWrites = false, extra = null } = {}) {
  // The app logs expected warnings (a corrupt blob, a blocked storage).
  // JSDOM echoes those to stderr with a stack trace, which buries the
  // test output. The suite checks behaviour, not log noise.
  const vc = new VirtualConsole();
  for (const level of ['log', 'info', 'warn', 'error', 'dir']) vc.on(level, () => {});
  vc.on('jsdomError', () => {});

  const dom = new JSDOM(read('index.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: vc,
    url: 'http://localhost/buddy/'
  });
  const w = dom.window;
  const bootErrors = [];
  w.addEventListener('error', e => bootErrors.push(e.message || String(e.error)));

  if (storageThrows) {
    // Browsers throw from localStorage when storage is blocked by policy,
    // when the profile is hardened, or in some private-browsing modes.
    Object.defineProperty(w, 'localStorage', {
      configurable: true,
      get() { throw new w.DOMException('The operation is insecure.', 'SecurityError'); }
    });
  } else {
    if (stored !== null) w.localStorage.setItem('buddy-state-v2', stored);
    // Other keys in the same storage, e.g. the usage-count preference.
    if (extra) {
      for (const [k, v] of Object.entries(extra)) w.localStorage.setItem(k, v);
    }
  }

  try {
    w.eval(read('i18n.js'));
    w.eval(read('scam-patterns.js'));
    // The counter is a separate module; before it exists there is nothing
    // to load.
    if (fs.existsSync(path.join(BUDDY_DIR, 'analytics.js'))) {
      w.eval(read('analytics.js'));
    }
    w.eval(read('app.js') + '\n;window.__buddy = { get state() { return state; }, save: save };');
  } catch (e) {
    bootErrors.push(e.message);
  }

  if (failWrites && !storageThrows) {
    // Reads keep working; writes start failing. The app booted believing
    // storage was fine, which is exactly the situation this covers.
    const real = w.localStorage;
    const blocked = {
      getItem: (k) => real.getItem(k),
      removeItem: (k) => real.removeItem(k),
      clear: () => real.clear(),
      key: (i) => real.key(i),
      setItem: () => { throw new w.DOMException('Quota exceeded.', 'QuotaExceededError'); },
      get length() { return real.length; }
    };
    Object.defineProperty(w, 'localStorage', {
      configurable: true,
      get() { return blocked; }
    });
    // Let a test put the working storage back, so it can also check that
    // the warning goes away again once saving works.
    var restoreStorage = () => {
      Object.defineProperty(w, 'localStorage', {
        configurable: true,
        get() { return real; }
      });
    };
  }

  return { w, bootErrors, restoreStorage: typeof restoreStorage === 'function' ? restoreStorage : null };
}

// Visits every screen. A screen that throws is a broken screen, even if
// the boot itself looked fine.
function visitScreens(w) {
  const out = [];
  for (const screen of ['home', 'people', 'meds', 'safety', 'help']) {
    try {
      w.eval(`show(${JSON.stringify(screen)})`);
      out.push({ screen, ok: true });
    } catch (e) {
      out.push({ screen, ok: false, error: e.message });
    }
  }
  return out;
}

// The tail every suite ends with, so they all report the same way.
function report(passed, warnings, errors) {
  console.log('\n=== RESULTS ===\n');
  console.log(`PASSED (${passed.length}):`);
  passed.forEach(p => console.log(`  ✓ ${p}`));

  console.log(`\nWARNINGS (${warnings.length}):`);
  warnings.forEach(wm => console.log(`  ⚠ ${wm}`));

  console.log(`\nERRORS (${errors.length}):`);
  errors.forEach(e => console.log(`  ✗ ${e}`));

  console.log(`\n=== Summary: ${passed.length} passed, ${warnings.length} warnings, ${errors.length} errors ===`);
  process.exit(errors.length > 0 ? 1 : 0);
}

module.exports = { boot, visitScreens, report, BUDDY_DIR };
