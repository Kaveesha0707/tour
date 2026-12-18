"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CATEGORIES,
  OPEN_SETTINGS_EVENT,
  readConsent,
  saveConsent,
  subscribeConsent,
  type Consent,
  type ConsentCategory,
} from "@/lib/consent";

// Cookie banner like the live site (bottom-left card + "Personalize Your Cookie Preferences" window).
// "Reject All" = only necessary cookies, so no tracking is loaded.

type Choice = Record<ConsentCategory, boolean>;
const NONE: Choice = { functional: false, analytics: false, advertisement: false };
const ALL: Choice = { functional: true, analytics: true, advertisement: true };
const SERVER = "server" as const;

const FONT = { fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' };
const pill = "min-h-[42px] w-full rounded-full px-3.5 py-2.5 text-sm font-semibold transition hover:-translate-y-px";
const grey = `${pill} border border-[#e2e8f0] bg-[#f1f5f9] text-[#1f2937] hover:bg-[#e2e8f0]`;
const modalBtn = "h-10 rounded-[3px] px-4 text-[15px] font-semibold transition";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-[34px] shrink-0 rounded-full transition-colors ${on ? "bg-[#3582C4]" : "bg-[#808080]"}`}
    >
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left] ${on ? "left-4" : "left-0.5"}`} />
    </button>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden className="transition-transform group-open:rotate-90">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export default function CookieBanner() {
  const consent = useSyncExternalStore<Consent | null | typeof SERVER>(subscribeConsent, readConsent, () => SERVER);
  const [choice, setChoice] = useState<Choice>(NONE);
  const dialog = useRef<HTMLDialogElement>(null);

  const openSettings = useCallback(() => {
    const saved = readConsent();
    setChoice(saved ? { functional: saved.functional, analytics: saved.analytics, advertisement: saved.advertisement } : NONE);
    dialog.current?.showModal();
  }, []);

  // The footer's "Cookie settings" link opens the window again.
  useEffect(() => {
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings);
  }, [openSettings]);

  const decide = (c: Choice) => {
    saveConsent(c);
    dialog.current?.close();
  };

  const showBanner = consent === null;

  return (
    <div style={FONT}>
      {showBanner && (
        <section
          role="region"
          aria-label="Cookie consent"
          className="fixed inset-x-2.5 bottom-2.5 z-[70] rounded-[18px] border border-[rgba(15,23,42,.07)] bg-white p-4 shadow-[0_18px_50px_rgba(15,23,42,.22)] sm:left-4 sm:right-auto sm:bottom-4 sm:w-[400px] sm:px-5 sm:pb-4 sm:pt-5"
        >
          <h2 className="mb-1.5 flex items-center gap-2 text-[17px] font-bold text-[#0f172a]">
            <span className="text-xl leading-none" aria-hidden>
              🍪
            </span>
            We respect your privacy
          </h2>
          <p className="text-[13.5px] leading-[1.55] text-[#475569]">
            Cookies help us improve your experience, deliver personalized content, and analyze traffic. You can choose which cookies to allow by
            clicking <b className="text-[#0f172a]">Customize</b>. Click <b className="text-[#0f172a]">Accept All</b> to consent or{" "}
            <b className="text-[#0f172a]">Reject All</b> to decline non-essential cookies.
          </p>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => decide(ALL)}
              className={`${pill} col-span-2 border border-[#13b48a] bg-[#13b48a] text-white shadow-[0_6px_16px_rgba(19,180,138,.35)] hover:bg-[#0fa07a]`}
            >
              Accept All
            </button>
            <button type="button" onClick={openSettings} className={grey}>
              Customize
            </button>
            <button type="button" onClick={() => decide(NONE)} className={grey}>
              Reject All
            </button>
          </div>
        </section>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="ceg-cookie-title"
        className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[768px] flex-col overflow-hidden rounded-md bg-white p-0 text-[#1f2937] shadow-2xl backdrop:bg-black/50 open:flex"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="flex items-center justify-between border-b border-[#e5e7eb] px-5 py-4">
          <h2 id="ceg-cookie-title" className="text-xl font-semibold">
            Personalize Your Cookie Preferences
          </h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="grid h-8 w-8 place-items-center rounded text-[#4b5563] hover:bg-[#f3f4f6]">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-2 pt-3 text-[15px] leading-7">
          <p>We use cookies to ensure smooth navigation and enable essential site functions. You can view detailed information about each cookie category below.</p>
          <p>
            Cookies marked as <b>Necessary</b> are stored in your browser because they are essential for basic site functionality.{" "}
            <b>These cookies do not require your consent under GDPR.</b>
          </p>
          <p>
            We also use third-party cookies to analyze site usage, remember your preferences, and deliver relevant content and ads. These will only be
            activated with your consent. You can choose to enable or disable these cookies, but please note that turning off some types may affect your
            browsing experience.
          </p>

          <div className="mt-3">
            {CATEGORIES.map((c) => (
              <div key={c.key} className="relative border-t border-[#e5e7eb] py-3.5">
                <details open className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-2 pr-28 text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
                    <Chevron />
                    {c.title}
                  </summary>
                  <p className="mt-2 pl-[22px] pr-12 text-[15px] leading-[1.5] text-[#374151]">{c.text}</p>
                </details>
                <div className="absolute right-1 top-3.5">
                  {c.key === "necessary" ? (
                    <span className="text-[15px] font-medium text-[#1863dc]">Always Active</span>
                  ) : (
                    <Switch on={choice[c.key]} label={c.title} onChange={(v) => setChoice((p) => ({ ...p, [c.key]: v }))} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-2 border-t border-[#e5e7eb] px-5 py-4 sm:grid-cols-[1fr_1.25fr_1fr]">
          <button type="button" onClick={() => decide(NONE)} className={`${modalBtn} border border-[#d1d5db] bg-white text-[#1f2937] hover:bg-[#f9fafb]`}>
            Reject All
          </button>
          <button type="button" onClick={() => decide(choice)} className={`${modalBtn} bg-[#1863dc] text-white hover:bg-[#1453b8]`}>
            Save Preferences
          </button>
          <button type="button" onClick={() => decide(ALL)} className={`${modalBtn} bg-[#1863dc] text-white hover:bg-[#1453b8]`}>
            Accept All
          </button>
        </div>
      </dialog>
    </div>
  );
}
