"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { CURRENCIES } from "@/lib/currency";
import { chooseLanguage, LANGUAGES, languageLabel, readLanguage } from "@/lib/language";

// "EN · USD" button in the header and the "Language and currency" window, like the live site.

type Tab = "lang" | "cur";
const noop = () => () => {};

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </svg>
  );
}

function DollarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9.2c-.5-1-1.6-1.7-3-1.7-1.8 0-3 1-3 2.3 0 3.2 6 1.7 6 4.6 0 1.3-1.3 2.3-3 2.3-1.5 0-2.6-.7-3.1-1.8M12 6v1.5M12 16.7v1.5" />
    </svg>
  );
}

export default function CurrencyPicker() {
  const { code, setCode } = useCurrency();
  const lang = useSyncExternalStore(noop, readLanguage, () => "en");
  const [tab, setTab] = useState<Tab>("lang");
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => {
    setTab("lang");
    dialog.current?.showModal();
  };

  const optionClass = (on: boolean) =>
    `flex w-full items-center gap-2 rounded-[14px] border px-4 py-3.5 text-left text-[15px] leading-[1.3] transition hover:-translate-y-px hover:border-[#13b48a] hover:shadow-[0_6px_18px_rgba(19,180,138,.14)] ${
      on ? "border-[#e3ebe8] bg-[#e9f6f4] font-bold text-teal-dark" : "border-[#e3ebe8] bg-white font-medium"
    }`;
  const check = (on: boolean) =>
    on && (
      <span className="ml-auto font-bold" aria-hidden>
        ✓
      </span>
    );
  const tabButton = (t: Tab, label: string, Icon: typeof GlobeIcon) => (
    <button
      type="button"
      role="tab"
      id={`cgx-tab-${t}`}
      aria-selected={tab === t}
      aria-controls={`cgx-pane-${t}`}
      onClick={() => setTab(t)}
      className={`-mb-px flex items-center gap-2 border-b-[3px] px-3 py-3 text-[15px] font-semibold transition md:px-[18px] md:text-base ${
        tab === t ? "border-teal-dark text-[#12332e]" : "border-transparent text-[#7a8b87] hover:text-[#12332e]"
      }`}
    >
      <Icon className="h-5 w-5" />
      {label}
    </button>
  );

  return (
    <>
      <button
        type="button"
        onClick={open}
        translate="no"
        aria-label={`Language and currency: ${languageLabel(lang)}, ${code}`}
        aria-haspopup="dialog"
        className="inline-flex h-9 min-w-9 items-center justify-center gap-[5px] rounded-[20px] px-[7px] text-[#1f2a30] transition hover:bg-[#eef4f2]"
      >
        <GlobeIcon className="h-[22px] w-[22px] shrink-0" />
        <span className="hidden text-[13px] font-semibold tracking-[0.3px] md:inline">
          {languageLabel(lang)} · {code}
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label="Language and currency"
        translate="no"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-[22px] bg-white p-0 text-[#12332e] backdrop:bg-[rgba(6,22,20,.55)] backdrop:backdrop-blur-[3px] open:flex md:top-7 md:bottom-auto md:mx-auto md:max-h-[calc(100dvh-56px)] md:w-[min(860px,calc(100%-32px))] md:rounded-3xl"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close"
          className="absolute right-3.5 top-3.5 grid h-10 w-10 place-items-center rounded-full bg-[#eef3f2] text-[22px] leading-none text-[#12332e] transition hover:bg-[#12332e] hover:text-white"
        >
          ×
        </button>
        <div className="flex gap-1.5 border-b border-[#e5ecea] px-3.5 pt-14 md:px-[26px]" role="tablist">
          {tabButton("lang", "Language", GlobeIcon)}
          {tabButton("cur", "Currency", DollarIcon)}
        </div>
        <div id="cgx-pane-lang" role="tabpanel" aria-labelledby="cgx-tab-lang" hidden={tab !== "lang"} className="overflow-auto px-2.5 pb-5 pt-3 md:px-5 md:pb-[22px] md:pt-4">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
            {LANGUAGES.map((l) => {
              const on = l.code === lang;
              return (
                <button
                  key={l.code}
                  type="button"
                  lang={l.code}
                  aria-pressed={on}
                  onClick={() => {
                    dialog.current?.close();
                    if (!on) chooseLanguage(l.code);
                  }}
                  className={optionClass(on)}
                >
                  <span>
                    {l.name}
                    {l.name !== l.english && (
                      <>
                        {" "}
                        <small lang="en" className="block text-[13px] font-medium text-[#7a8b87] md:inline">
                          {l.english}
                        </small>
                      </>
                    )}
                  </span>
                  {check(on)}
                </button>
              );
            })}
          </div>
        </div>
        <div id="cgx-pane-cur" role="tabpanel" aria-labelledby="cgx-tab-cur" hidden={tab !== "cur"} className="overflow-auto px-2.5 pb-5 pt-3 md:px-5 md:pb-[22px] md:pt-4">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
            {CURRENCIES.map((c) => {
              const on = c.code === code;
              return (
                <button
                  key={c.code}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setCode(c.code);
                    setTimeout(() => dialog.current?.close(), 180);
                  }}
                  className={optionClass(on)}
                >
                  <span>
                    {c.name}{" "}
                    <small className="block text-[13px] font-medium text-[#7a8b87] md:inline">
                      {c.code}
                      {c.symbol.trim() !== c.code ? ` · ${c.symbol.trim()}` : ""}
                    </small>
                  </span>
                  {check(on)}
                </button>
              );
            })}
          </div>
          <p className="mx-1.5 mt-1.5 pt-2 text-[12.5px] text-[#7a8b87]">
            Prices are converted at today’s exchange rate for your information. Bookings are charged in US dollars (USD). Have a Sri Lankan card?
            Choose Sri Lankan rupee (LKR) to pay in rupees.
          </p>
        </div>
      </dialog>
    </>
  );
}
