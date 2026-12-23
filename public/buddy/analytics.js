/* ========== BUDDY — anonymous usage counts ==========
 *
 * Buddy's promise is that a parent's contacts, medicines and notes stay on
 * their phone. That promise is about DATA, not about counting page loads,
 * and the two are easy to confuse. So this file is deliberately narrow.
 *
 * What it does:
 *   - counts that the app was opened, in which language, and which
 *     features were used
 *   - sends nothing else. No names, no phone numbers, no email addresses,
 *     no note content, no medicine names, no message text, ever
 *   - writes no cookies (see below)
 *   - stops entirely when the person switches it off
 *
 * WHY NOT `client_storage: 'none'`
 *
 * That was the GA3 / analytics.js setting. GA4 does not implement it — it
 * still leaves a `_ga` cookie behind, and people have been writing bug
 * reports about it for years. The documented way to be cookieless in GA4 is
 * Consent Mode v2 with `analytics_storage: 'denied'`, which sends
 * cookieless pings and reads and writes no Analytics cookie. That is what
 * this uses.
 *
 * THE MEASUREMENT ID
 *
 * G-EKQ0LBDH9Z is the property this site already uses, hardcoded the same
 * way in layouts/partials/google_analytics.html. Buddy lives in a static
 * folder with no Hugo templating, so it cannot read a config value. If the
 * site's measurement ID ever changes, change it here too.
 *
 * The site's own pages keep their cookies — the privacy page says so.
 * Buddy is the cookieless one.
 */

const GA_ID = 'G-EKQ0LBDH9Z';
const ANALYTICS_KEY = 'buddy-analytics-optin';

let analyticsEnabled = true;

// Has the person said yes? Default is yes, and the app says plainly that
// it is counting — see the privacy note in the footer. Defaulting to "no"
// would silently under-report every language, which is worse than being
// clear about it.
function analyticsOptedIn() {
  try {
    const stored = localStorage.getItem(ANALYTICS_KEY);
    return stored === null ? true : stored === 'on';
  } catch (e) {
    return true;
  }
}

function setAnalyticsOptIn(on) {
  analyticsEnabled = !!on;
  try {
    localStorage.setItem(ANALYTICS_KEY, on ? 'on' : 'off');
  } catch (e) { /* storage may be blocked; the session flag still applies */ }
  if (!on) {
    // gtag.js checks this before it sends anything.
    window['ga-disable-' + GA_ID] = true;
  } else {
    delete window['ga-disable-' + GA_ID];
    // Turning it on after the page has already loaded means the tag was
    // never fetched. Fetch it now, or the switch would look like it did
    // nothing until the next reload.
    if (typeof window.gtag !== 'function') loadAnalytics();
  }
}

function loadAnalytics() {
  // Read the stored preference back. This line used to be missing, and
  // the switch did nothing: the flag started as true on every page load,
  // so a person who had turned the counting off still got counted until
  // the tab was closed and reopened.
  analyticsEnabled = analyticsOptedIn();
  if (!analyticsEnabled) {
    window['ga-disable-' + GA_ID] = true;
    return;
  }
  // Offline is the normal case for this app on a parent's phone. Do not
  // wait on a request that cannot succeed.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // Consent Mode v2. Denying analytics storage is what makes GA4
  // cookieless: it still counts, but reads and writes no _ga cookie.
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  gtag('js', new Date());
  gtag('config', GA_ID, {
    // No advertising features, no demographics, no remarketing audiences.
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
  document.head.appendChild(script);
}

// Record a step. The names are deliberately dull so they read clearly in
// the GA4 events report.
function buddyTrackEvent(name, params) {
  if (!analyticsEnabled) return;
  try {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, params || {});
  } catch (e) {
    // Measurement must never be able to break the app.
  }
}

if (typeof window !== 'undefined') {
  window.BuddyAnalytics = { load: loadAnalytics, track: buddyTrackEvent, optedIn: analyticsOptedIn, setOptIn: setAnalyticsOptIn };
}
