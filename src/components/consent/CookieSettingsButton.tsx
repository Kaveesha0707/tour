"use client";

import { openCookieSettings } from "@/lib/consent";

/** Footer link that opens the cookie preferences window again, so visitors can change their choice. */
export default function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  );
}
