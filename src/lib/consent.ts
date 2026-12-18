// Cookie consent – what the visitor allowed in the cookie banner.
// Saved in the "ceg_consent" cookie for 365 days. Nothing here talks to a server.
//
// Tracking must check this before loading:
//   - GA4        → hasConsent("analytics")
//   - Meta pixel → hasConsent("advertisement")
// "Reject All" leaves both off, so no tracking script is loaded.

export type ConsentCategory = "functional" | "analytics" | "advertisement";
export type Consent = Record<ConsentCategory, boolean> & { necessary: true; savedAt: string; version: 1 };

const COOKIE = "ceg_consent";
const MAX_AGE = 365 * 24 * 60 * 60;
export const CONSENT_EVENT = "ceg:consent";
export const OPEN_SETTINGS_EVENT = "ceg:cookie-settings";

export const CATEGORIES: { key: "necessary" | ConsentCategory; title: string; text: string }[] = [
  {
    key: "necessary",
    title: "Necessary Cookies",
    text: "Necessary cookies enable essential site features like secure log-ins and consent preference adjustments. They do not store personal data.",
  },
  {
    key: "functional",
    title: "Functional Cookies",
    text: "Functional cookies support features like content sharing on social media, collecting feedback, and enabling third-party tools.",
  },
  {
    key: "analytics",
    title: "Analytical Cookies",
    text: "Analytical cookies track visitor interactions, providing insights on metrics like visitor count, bounce rate, and traffic sources.",
  },
  {
    key: "advertisement",
    title: "Advertisement Cookies",
    text: "Advertisement cookies deliver personalized ads based on your previous visits and analyze the effectiveness of ad campaigns.",
  },
];

let cachedRaw: string | null | undefined;
let cachedConsent: Consent | null = null;

/** The saved choice, or null when the visitor has not chosen yet (or on the server). */
export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? null;
  if (raw === cachedRaw) return cachedConsent;
  cachedRaw = raw;
  try {
    const v = raw ? JSON.parse(decodeURIComponent(raw)) : null;
    cachedConsent = v && v.version === 1 ? { ...v, necessary: true } : null;
  } catch {
    cachedConsent = null;
  }
  return cachedConsent;
}

export function saveConsent(choice: Record<ConsentCategory, boolean>): Consent {
  const consent: Consent = { ...choice, necessary: true, savedAt: new Date().toISOString(), version: 1 };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(consent))}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

export function hasConsent(category: ConsentCategory): boolean {
  return readConsent()?.[category] === true;
}

/** Subscribe to consent changes (for useSyncExternalStore). */
export function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
