"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, SearchIcon } from "@/components/icons";

type Destination = { id: number; name: string };
type Activity = { label: string; href: string; emoji: string };
type Choice = { kind: "dest"; id: number; name: string } | { kind: "act"; label: string; href: string };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
const dmy = (iso: string) => (iso ? iso.split("-").reverse().join("-") : "");

// Hero search bar: where, dates, guests. Results open on the WordPress site for now (same URLs as the live search).
export default function HeroSearch({
  destinations,
  activities,
  toursUrl,
  productSearchUrl,
}: {
  destinations: Destination[];
  activities: Activity[];
  toursUrl: string;
  productSearchUrl: string;
}) {
  const [term, setTerm] = useState("");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [date, setDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [panel, setPanel] = useState<"" | "where" | "guests">("");
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const dateInput = useRef<HTMLInputElement>(null);

  // Close panels when clicking outside or pressing Escape.
  useEffect(() => {
    if (!panel) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setPanel("");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel("");
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  const t = norm(term);
  const destMatches = (t ? destinations.filter((d) => norm(d.name).includes(t)) : destinations).slice(0, t ? 5 : 6);
  const actMatches = (t ? activities.filter((a) => norm(a.label).includes(t)) : activities).slice(0, t ? 3 : 5);

  const pick = (c: Choice) => {
    setChoice(c);
    setTerm(c.kind === "dest" ? c.name : c.label);
    setPanel("");
  };

  const go = () => {
    let c = choice;
    if (!c && t) {
      const exact = destinations.find((d) => norm(d.name) === t || norm(d.name).split(" (")[0] === t);
      if (exact) c = { kind: "dest", id: exact.id, name: exact.name };
    }
    if (c?.kind === "act") {
      router.push(c.href);
      return;
    }
    if (!c && t) {
      router.push(`${productSearchUrl}?s=${encodeURIComponent(term.trim())}&post_type=product`);
      return;
    }
    const q = new URLSearchParams({
      ovabrw_destination: c?.kind === "dest" ? String(c.id) : "all",
      ovabrw_pickup_date: dmy(date),
      ovabrw_adults: String(adults),
      ovabrw_childrens: String(children),
      ovabrw_babies: "0",
    });
    router.push(`${toursUrl}?${q}`);
  };

  const guestsLabel = `${adults} adult${adults === 1 ? "" : "s"}${children ? `, ${children} child${children === 1 ? "" : "ren"}` : ""}`;
  const dateLabel = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "Anytime";

  return (
    <div ref={root} className="relative z-10 mx-auto w-full max-w-[1100px]">
      <div className="flex flex-col gap-1 rounded-3xl bg-white p-2 shadow-[0_12px_40px_rgba(6,36,29,0.16)] md:flex-row md:items-center md:rounded-full">
        {/* Where */}
        <label className="flex flex-1 items-center gap-3 rounded-full px-4 py-3 md:py-2">
          <SearchIcon className="h-5 w-5 shrink-0 text-teal-dark" />
          <input
            type="text"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setChoice(null);
              setPanel("where");
            }}
            onFocus={() => setPanel("where")}
            onKeyDown={(e) => e.key === "Enter" && go()}
            placeholder="Search destinations or activities"
            aria-label="Search destinations or activities"
            enterKeyHint="search"
            autoComplete="off"
            className="w-full bg-transparent text-base text-deep outline-none placeholder:text-muted"
          />
          {term && (
            <button type="button" aria-label="Clear" onClick={() => { setTerm(""); setChoice(null); }} className="text-xl leading-none text-muted">
              ×
            </button>
          )}
        </label>

        <span className="hidden h-8 w-px bg-black/10 md:block" />

        <div className="grid grid-cols-2 md:flex md:flex-none">
          {/* Dates */}
          <button
            type="button"
            onClick={() => {
              const el = dateInput.current;
              if (!el) return;
              el.min = new Date().toISOString().slice(0, 10); // no past dates (set on click, not during render)
              if (el.showPicker) el.showPicker();
              else el.focus();
            }}
            className="relative flex items-center gap-3 rounded-full px-4 py-2 text-left md:w-52"
          >
            <span className="flex flex-col">
              <small className="text-[11px] font-semibold uppercase tracking-wide text-muted">Dates</small>
              <b className="text-[15px] font-semibold text-deep">{dateLabel}</b>
            </span>
            <ChevronDownIcon className="ml-auto h-4 w-4 text-muted" />
            <input
              ref={dateInput}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Date"
              tabIndex={-1}
              className="pointer-events-none absolute inset-0 opacity-0"
            />
          </button>

          {/* Guests */}
          <button
            type="button"
            onClick={() => setPanel(panel === "guests" ? "" : "guests")}
            aria-expanded={panel === "guests"}
            className="flex items-center gap-3 rounded-full px-4 py-2 text-left md:w-52"
          >
            <span className="flex flex-col">
              <small className="text-[11px] font-semibold uppercase tracking-wide text-muted">Guests</small>
              <b className="text-[15px] font-semibold text-deep">{guestsLabel}</b>
            </span>
            <ChevronDownIcon className="ml-auto h-4 w-4 text-muted" />
          </button>
        </div>

        <button
          type="button"
          onClick={go}
          className="flex items-center justify-center gap-2 rounded-full bg-teal-dark px-7 py-3.5 text-base font-semibold text-white transition hover:bg-deep"
        >
          <SearchIcon className="h-5 w-5" />
          Search
        </button>
      </div>

      {panel === "where" && (destMatches.length > 0 || actMatches.length > 0) && (
        <div role="listbox" className="absolute left-0 top-full mt-2 w-full max-w-md rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5">
          {destMatches.length > 0 && (
            <>
              <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">{t ? "Destinations" : "Popular destinations"}</p>
              {destMatches.map((d) => (
                <button key={d.id} type="button" role="option" aria-selected={false} onClick={() => pick({ kind: "dest", ...d })} className="block w-full rounded-lg px-2 py-2 text-left text-[15px] text-deep hover:bg-mint">
                  📍 {d.name}
                </button>
              ))}
            </>
          )}
          {actMatches.length > 0 && (
            <>
              <p className="px-2 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">Activities</p>
              {actMatches.map((a) => (
                <button key={a.href} type="button" role="option" aria-selected={false} onClick={() => pick({ kind: "act", label: a.label, href: a.href })} className="block w-full rounded-lg px-2 py-2 text-left text-[15px] text-deep hover:bg-mint">
                  {a.emoji} {a.label}
                </button>
              ))}
            </>
          )}
        </div>
      )}

      {panel === "guests" && (
        <div role="dialog" aria-label="Guests" className="absolute right-0 top-full mt-2 w-full max-w-xs rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5 md:right-36">
          {[
            { label: "Adults", sub: "Age 12 and over", value: adults, set: setAdults, min: 1 },
            { label: "Children", sub: "Age 2 to 11", value: children, set: setChildren, min: 0 },
          ].map((g) => (
            <div key={g.label} className="flex items-center justify-between py-2">
              <span>
                <b className="block text-[15px] text-deep">{g.label}</b>
                <small className="text-muted">{g.sub}</small>
              </span>
              <span className="flex items-center gap-3">
                <button type="button" aria-label={`Fewer ${g.label.toLowerCase()}`} disabled={g.value <= g.min} onClick={() => g.set(g.value - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-black/15 text-lg disabled:opacity-30">
                  −
                </button>
                <b className="w-5 text-center">{g.value}</b>
                <button type="button" aria-label={`More ${g.label.toLowerCase()}`} disabled={g.value >= 20} onClick={() => g.set(g.value + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-teal-dark text-lg text-teal-dark disabled:opacity-30">
                  +
                </button>
              </span>
            </div>
          ))}
          <button type="button" onClick={() => setPanel("")} className="mt-2 w-full rounded-full bg-deep py-2.5 text-sm font-semibold text-white">
            Done
          </button>
        </div>
      )}
    </div>
  );
}
