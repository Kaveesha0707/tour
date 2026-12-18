"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { readConsent, subscribeConsent } from "@/lib/consent";
import { GA4_ID, TRACKING_ON, track, trackPageView } from "@/lib/tracking";

// Loads the Meta pixel and GA4 only after consent, sends PageView on every route change,
// and a "Contact" event when someone opens WhatsApp from any button on the site.

function PageViews() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const allowed = !!consent && (consent.analytics || consent.advertisement);

  useEffect(() => {
    if (allowed) trackPageView();
  }, [pathname, search, allowed]);

  return null;
}

function WhatsAppClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      const href = a?.getAttribute("href") ?? "";
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) track("Contact", undefined, { method: "WhatsApp", page: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

export default function Analytics() {
  // Re-renders when consent changes, so the scripts load right after "Accept".
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  if (!TRACKING_ON) return null;
  const meta = !!consent?.advertisement;
  const ga = !!GA4_ID && !!consent?.analytics;

  return (
    <>
      {meta && <Script id="meta-pixel" src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
      {ga && <Script id="ga4" src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`} strategy="afterInteractive" />}
      <Suspense fallback={null}>
        <PageViews />
      </Suspense>
      <WhatsAppClicks />
    </>
  );
}
