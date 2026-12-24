/**
 * Google Analytics 4, loaded only after the visitor says yes (Consent Mode v2, basic).
 * shop.survivalbase.net shares the survivalbase.net cookie, so one visit runs from this site into the Shopify checkout.
 */

/** Measurement ID of the GA4 web stream ("G-XXXXXXXXXX"). Empty: no banner, no tag, no cookies. */
export const GA_ID: string = '';

const KEY = 'sb-consent';
export type Consent = 'granted' | 'denied';

declare global { interface Window { dataLayer?: unknown[] } }

export const analyticsOn = GA_ID !== '';

export function savedConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch { return null; }
}

// gtag.js reads the arguments object itself, not an array.
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
};

const state = (c: Consent) => ({ analytics_storage: c, ad_storage: c, ad_user_data: c, ad_personalization: 'denied' });

let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  gtag('consent', 'default', state('denied'));
  gtag('consent', 'update', state('granted'));
  gtag('js', new Date());
  gtag('config', GA_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
  document.head.appendChild(s);
}

/** Call once on start: a visitor who already said yes gets the tag straight away. */
export function startAnalytics() {
  if (analyticsOn && savedConsent() === 'granted') load();
}

export function setConsent(c: Consent) {
  try { localStorage.setItem(KEY, c); } catch { /* private mode: asked again next visit */ }
  if (!analyticsOn) return;
  if (c === 'granted') load();
  else if (loaded) gtag('consent', 'update', state('denied'));
}
