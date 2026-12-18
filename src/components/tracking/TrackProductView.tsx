"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { readConsent, subscribeConsent } from "@/lib/consent";
import { track, type TrackedItem } from "@/lib/tracking";

/** ViewContent / view_item once per tour page (also right after the visitor accepts cookies). */
export default function TrackProductView({ item }: { item: TrackedItem }) {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const sent = useRef<string | null>(null);
  const allowed = !!consent && (consent.analytics || consent.advertisement);

  useEffect(() => {
    if (!allowed || sent.current === String(item.id)) return;
    sent.current = String(item.id);
    track("ViewContent", item);
  }, [allowed, item]);

  return null;
}
