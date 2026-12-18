// Meta pixel + GA4 events (client side). Nothing is sent unless:
//   1. tracking is switched on with NEXT_PUBLIC_TRACKING=on (keep it off on staging so test visits
//      do not mix with the live site's numbers), and
//   2. the visitor allowed it in the cookie banner:
//        Meta pixel → "Advertisement Cookies", GA4 → "Analytical Cookies".
// "Reject All" = no tracking script is loaded at all.
// Purchase is fired by WordPress on the order-received page, not here.

import { hasConsent } from "@/lib/consent";

export const TRACKING_ON = process.env.NEXT_PUBLIC_TRACKING === "on";
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "2362602244579119";
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: Fbq };
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const metaAllowed = () => TRACKING_ON && hasConsent("advertisement");
export const gaAllowed = () => TRACKING_ON && !!GA4_ID && hasConsent("analytics");

/** The standard Meta pixel queue, so events sent before fbevents.js loads are not lost. */
export function ensureFbq() {
  if (window.fbq) return;
  const q = function (...args: unknown[]) {
    // eslint-disable-next-line prefer-spread -- fbevents.js expects `this` to be the queue
    if (q.callMethod) q.callMethod.apply(q, args);
    else q.queue.push(args);
  } as Fbq;
  q.push = q;
  q.loaded = true;
  q.version = "2.0";
  q.queue = [];
  window.fbq = q;
  window._fbq = q;
  q("init", META_PIXEL_ID);
}

/** gtag() just queues into dataLayer until gtag.js loads. */
export function ensureGtag() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js needs the real `arguments` object
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA4_ID, { send_page_view: false });
}

const debug = (...a: unknown[]) => {
  if (process.env.NODE_ENV !== "production") console.info("[tracking]", ...a);
};

export function trackPageView() {
  debug("PageView", location.pathname + location.search, { meta: metaAllowed(), ga4: gaAllowed() });
  if (metaAllowed()) {
    ensureFbq();
    window.fbq!("track", "PageView");
  }
  if (gaAllowed()) {
    ensureGtag();
    window.gtag!("event", "page_view", { page_location: location.href, page_title: document.title });
  }
}

export type TrackedItem = { id: number | string; name: string; price: number; category?: string };

type MetaEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Contact";
const GA4_NAME: Record<MetaEvent, string> = {
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  InitiateCheckout: "begin_checkout",
  Contact: "generate_lead",
};

/** Send one event to both tools (each only if allowed). Prices are always in USD. */
/** Wait a moment before leaving the page so queued events can go out. */
export const leaveDelay = () => (metaAllowed() || gaAllowed() ? 350 : 0);

export function track(event: MetaEvent, item?: TrackedItem & { value?: number }, extra: Record<string, unknown> = {}) {
  const value = item ? (item.value ?? item.price) : undefined;
  debug(event, item ?? "", extra, { meta: metaAllowed(), ga4: gaAllowed() });
  if (metaAllowed()) {
    ensureFbq();
    window.fbq!(
      "track",
      event,
      item
        ? { content_ids: [String(item.id)], content_name: item.name, content_type: "product", value, currency: "USD", ...extra }
        : { ...extra },
    );
  }
  if (gaAllowed()) {
    ensureGtag();
    window.gtag!(
      "event",
      GA4_NAME[event],
      item
        ? { currency: "USD", value, items: [{ item_id: String(item.id), item_name: item.name, item_category: item.category, price: item.price }], ...extra }
        : { ...extra },
    );
  }
}
