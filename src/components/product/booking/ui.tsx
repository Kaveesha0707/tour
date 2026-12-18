"use client";

import { useEffect, useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons";

// Small building blocks shared by the two booking forms (Udawalawe safari and other tours).

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-12-24" */
export const isoDate = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

const parseIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "Thu, 24 Dec 2026" */
export function niceDate(s: string): string {
  return parseIso(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

/** "dd-mm-yyyy", the date format the ova-brw booking form uses. */
export function ovaDate(s: string): string {
  const [y, m, d] = s.split("-");
  return `${d}-${m}-${y}`;
}

/** Today's date, known only in the browser (so the page can still be pre-rendered). */
export function useToday(): string | null {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const n = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date must come from the visitor's clock
    setToday(isoDate(n.getFullYear(), n.getMonth(), n.getDate()));
  }, []);
  return today;
}

/** Month calendar like the live site: Monday first, past days disabled, 18 months ahead. */
export function Calendar({ value, onChange }: { value: string | null; onChange: (date: string) => void }) {
  const today = useToday();
  const [view, setView] = useState<{ y: number; m: number } | null>(null);

  const base = value ?? today;
  const shown = view ?? (base ? { y: parseIso(base).getFullYear(), m: parseIso(base).getMonth() } : null);

  if (!today || !shown) {
    return <div className="h-[330px] rounded-2xl border border-[#e3ebe9] bg-white" aria-hidden="true" />;
  }

  const t = parseIso(today);
  const minIndex = t.getFullYear() * 12 + t.getMonth();
  const index = shown.y * 12 + shown.m;
  const offset = (new Date(shown.y, shown.m, 1).getDay() + 6) % 7;
  const days = new Date(shown.y, shown.m + 1, 0).getDate();
  const go = (step: number) => {
    const v = index + step;
    setView({ y: Math.floor(v / 12), m: v % 12 });
  };

  return (
    <div className="rounded-2xl border border-[#e3ebe9] bg-white p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index <= minIndex}
          aria-label="Previous month"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfe7e5] text-lg text-deep disabled:opacity-30"
        >
          ‹
        </button>
        <b className="text-[15px] font-bold text-deep">
          {MONTHS[shown.m]} {shown.y}
        </b>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index >= minIndex + 17}
          aria-label="Next month"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfe7e5] text-lg text-deep disabled:opacity-30"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-muted">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d} className="py-1.5">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: offset }, (_, i) => (
          <i key={`e${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const d = i + 1;
          const key = isoDate(shown.y, shown.m, d);
          const past = key < today;
          const on = key === value;
          return (
            <button
              key={key}
              type="button"
              disabled={past}
              onClick={() => onChange(key)}
              aria-label={niceDate(key)}
              aria-pressed={on}
              className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold transition ${
                on
                  ? "bg-teal-dark text-white"
                  : past
                    ? "text-[#c3cecb]"
                    : key === today
                      ? "border-2 border-teal-dark text-deep"
                      : "text-deep hover:bg-mint"
              }`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  extra,
}: {
  label: string;
  hint?: ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  extra?: ReactNode;
}) {
  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full border text-lg leading-none transition disabled:border-[#e3ebe9] disabled:text-[#c3cecb] border-teal-dark text-teal-dark hover:bg-mint";
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <b className="block text-[15px] font-bold text-deep">{label}</b>
        {hint && <small className="block text-xs text-muted">{hint}</small>}
        {extra}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Remove one ${label.toLowerCase()}`}>
          −
        </button>
        <span className="w-5 text-center text-base font-bold text-deep" aria-live="polite">
          {value}
        </span>
        <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`Add one ${label.toLowerCase()}`}>
          +
        </button>
      </div>
    </div>
  );
}

/** "Your booking" row: label (with optional Change link) on the left, value on the right. */
export function SummaryRow({ label, value, sub, empty, onChange }: { label: string; value: ReactNode; sub?: ReactNode; empty?: boolean; onChange?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#e3ebe9] py-2 text-[13.5px] last:border-0">
      <span className="shrink-0 text-[#4d5f5b]">
        {label}
        {onChange && (
          <button type="button" onClick={onChange} className="ml-2 text-xs font-semibold text-teal-dark underline underline-offset-2">
            Change
          </button>
        )}
      </span>
      <span className={`text-right ${empty ? "text-[#8a9a97]" : "font-semibold text-deep"}`}>
        {value}
        {sub && <small className="block text-xs font-normal text-muted">{sub}</small>}
      </span>
    </div>
  );
}

export function PayChoice({ deposit, onChange, percent }: { deposit: boolean; onChange: (d: boolean) => void; percent: number }) {
  const opt = (on: boolean, title: string, sub: string, value: boolean) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(value)}
      className={`flex-1 rounded-xl border px-2 py-2.5 text-center transition ${
        on ? "border-teal-dark bg-mint text-teal-dark" : "border-[#dfe7e5] bg-white text-deep hover:border-teal-dark"
      }`}
    >
      <b className="block text-[14.5px] font-bold">{title}</b>
      <small className="block text-xs text-muted">{sub}</small>
    </button>
  );
  return (
    <div>
      <h4 className="mb-3 text-[15px] font-bold text-deep">How would you like to pay?</h4>
      <div className="flex gap-2">
        {opt(!deposit, "Pay in full", "Pay the total now", false)}
        {opt(deposit, `Pay ${percent}% now`, "Rest on the day", true)}
      </div>
    </div>
  );
}

export function QuoteButton({ href }: { href: string }) {
  return (
    <>
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className="mt-3 flex h-[52px] items-center justify-center gap-2.5 rounded-full border-2 border-[#25d366] bg-white text-[15.5px] font-bold text-deep transition hover:bg-[#effcf3]"
      >
        <WhatsAppIcon className="h-5 w-5 text-[#25d366]" />
        Get a quote on WhatsApp
      </a>
      <p className="mt-2 text-center text-xs leading-relaxed text-muted">
        Not ready to book? Send your trip details to us on WhatsApp. No payment needed.
      </p>
    </>
  );
}

/**
 * Scroll to a section, leaving room for the sticky header. Finds an element with this id or
 * data-anchor (the booking card is on the page twice: phone and desktop) that is visible.
 */
export function scrollToId(id: string) {
  const el = [...document.querySelectorAll<HTMLElement>(`#${id}, [data-anchor="${id}"]`)].find((e) => e.offsetParent !== null);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: "smooth" });
}

/** Mobile sticky bar at the bottom of the screen (hidden on large screens). */
export function StickyBar({ top, main, sub, button, onClick }: { top: ReactNode; main: ReactNode; sub?: ReactNode; button: string; onClick: () => void }) {
  useEffect(() => {
    document.body.dataset.stickyBar = "1";
    return () => {
      delete document.body.dataset.stickyBar;
    };
  }, []);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[#e3ebe9] bg-white px-4 py-3 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] lg:hidden">
      <div className="min-w-0 leading-tight">
        <small className="block truncate text-xs text-muted">{top}</small>
        <b className="block text-lg font-extrabold text-deep">{main}</b>
        {sub && <small className="block truncate text-xs text-muted">{sub}</small>}
      </div>
      <button type="button" onClick={onClick} className="h-12 shrink-0 rounded-full bg-deep px-5 text-[15px] font-bold text-white">
        {button}
      </button>
    </div>
  );
}
