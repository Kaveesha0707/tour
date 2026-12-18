"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useMoney } from "@/components/currency/CurrencyProvider";
import { track } from "@/lib/tracking";
import {
  dayUsd,
  extraKmUsd,
  GUIDE_LANGUAGE,
  HIRE_CATEGORIES,
  HIRE_ITEMS,
  hireSpecs,
  KM_PER_DAY,
  type HireCategory,
  type HireItem,
} from "@/lib/vehicle-hire";
import "./vehicle-hire.css";

// "Everything you need. One beautiful journey." – the vehicle & guide hire carousel from the live
// home page: category chips, a centred carousel that moves by itself, and a request form that
// opens WhatsApp with the details. No booking or payment happens on the website.

const WHATSAPP = "94762719699";

/** Pause the automatic sliding for a while (after a click or touch). */
function holdFor(s: { until: number }, ms: number) {
  s.until = Date.now() + ms;
}

function Scene() {
  return (
    <>
      <span className="csv-sun" />
      <i className="csv-cl c1" />
      <i className="csv-cl c2" />
      <div className="csv-hills" />
      <div className="csv-near" />
      <div className="csv-road" />
    </>
  );
}

function picture(it: HireItem, option?: string) {
  return it.images.find((i) => i.label === option) ?? it.images[0];
}

function usePriceText() {
  const money = useMoney();
  return (it: HireItem) => {
    const usd = dayUsd(it);
    if (!usd) return { main: "Get a free quote", small: "" };
    return {
      main: `From ${money(usd, "whole")} / day`,
      small: `${KM_PER_DAY} km/day incl. · extra ${money(extraKmUsd(it), "exact")}/km`,
    };
  };
}

export default function VehicleHire() {
  const [cat, setCat] = useState<HireCategory | "all">("all");
  const [active, setActive] = useState(HIRE_ITEMS[0].id);
  const [replay, setReplay] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [started, setStarted] = useState(false);
  const [options, setOptions] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<{ item: HireItem; option?: string } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const state = useRef({ paused: false, inView: false, until: 0, open: false });
  const priceText = usePriceText();
  const closeForm = useCallback(() => setOpen(null), []);

  const shown = useMemo(() => HIRE_ITEMS.filter((it) => cat === "all" || it.cat === cat), [cat]);

  const center = useCallback((id: string, instant = false) => {
    const tr = trackRef.current;
    const el = tr?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!tr || !el) return;
    tr.scrollTo({ left: el.offsetLeft - (tr.clientWidth - el.offsetWidth) / 2, behavior: instant ? "instant" : "smooth" });
  }, []);

  // Which card is in the middle of the track.
  const pick = useCallback(() => {
    const tr = trackRef.current;
    if (!tr) return;
    const mid = tr.scrollLeft + tr.clientWidth / 2;
    let best: string | null = null;
    let bestD = Infinity;
    for (const it of shown) {
      const el = tr.querySelector<HTMLElement>(`[data-id="${it.id}"]`);
      if (!el) continue;
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < bestD) [best, bestD] = [it.id, d];
    }
    if (best)
      setActive((prev) => {
        if (prev !== best) setReplay((r) => ({ ...r, [best!]: (r[best!] ?? 0) + 1 }));
        return best!;
      });
  }, [shown]);

  const step = useCallback(
    (d: number) => {
      const i = shown.findIndex((it) => it.id === active);
      const next = shown[(i + d + shown.length) % shown.length];
      if (next) center(next.id);
    },
    [shown, active, center],
  );
  const hold = (ms: number) => holdFor(state.current, ms);

  useEffect(() => {
    state.current.open = !!open;
  }, [open]);

  // Cards pop in one after another when the section comes into view, and again after a filter.
  useEffect(() => {
    const tr = trackRef.current;
    if (!tr) return;
    const io = new IntersectionObserver(([e]) => {
      state.current.inView = e.isIntersecting;
      if (e.isIntersecting) setStarted(true);
    }, { threshold: 0.3 });
    io.observe(tr);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const timers = [setTimeout(() => setRevealed(new Set()), 0)];
    shown.forEach((it, i) => timers.push(setTimeout(() => setRevealed((s) => new Set(s).add(it.id)), 40 + i * 140)));
    return () => timers.forEach(clearTimeout);
  }, [started, shown]);

  // Moves to the next card every 3.8 s while the section is on screen and nobody is using it.
  useEffect(() => {
    const id = setInterval(() => {
      const s = state.current;
      if (s.paused || !s.inView || document.hidden || Date.now() < s.until || s.open) return;
      step(1);
    }, 3800);
    return () => clearInterval(id);
  }, [step]);

  useEffect(() => {
    const onResize = () => center(active, true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active, center]);

  const chooseCat = (c: HireCategory | "all") => {
    setCat(c);
    hold(6000);
    const first = HIRE_ITEMS.find((it) => c === "all" || it.cat === c);
    if (first) {
      setActive(first.id);
      requestAnimationFrame(() => center(first.id, true));
    }
  };

  return (
    <section className="csv" id="rentals" aria-labelledby="csv-title">
      <div className="csv-in">
        <div className="csv-head">
          <div>
            <p className="csv-eye">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
                <path d="M9 3v15M15 6v15" />
              </svg>
              Plan your dream holiday
            </p>
            <h2 id="csv-title">
              Everything you need.
              <br />
              One beautiful <em>journey.</em>
            </h2>
          </div>
          <p className="csv-lead">
            Cars and vans with a friendly driver, tuk tuks, scooters and local tour guides. Pick a vehicle, choose your dates and we confirm on WhatsApp.
          </p>
        </div>

        <div className="csv-chips" role="group" aria-label="Filter by type">
          {HIRE_CATEGORIES.map(([c, label]) => (
            <button key={c} type="button" className={`csv-chip${cat === c ? " on" : ""}`} aria-pressed={cat === c} onClick={() => chooseCat(c)}>
              {label}
            </button>
          ))}
        </div>

        <div
          ref={trackRef}
          className="csv-track cf"
          onScroll={() => requestAnimationFrame(pick)}
          onMouseEnter={() => (state.current.paused = true)}
          onMouseLeave={() => (state.current.paused = false)}
          onTouchStart={() => hold(8000)}
        >
          {HIRE_ITEMS.map((it) => {
            const option = options[it.id] ?? (it.images.length > 1 ? it.images[0].label : undefined);
            const img = picture(it, option);
            const price = priceText(it);
            const isActive = it.id === active;
            return (
              <div
                key={it.id}
                data-id={it.id}
                hidden={!shown.includes(it)}
                className={`csv-card${revealed.has(it.id) ? " in" : ""}${isActive ? " act" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={`${it.name}: ${price.main}. Open the request form`}
                onClick={() => setOpen({ item: it, option })}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
                    e.preventDefault();
                    setOpen({ item: it, option });
                  }
                }}
              >
                <div className="csv-ph">
                  <Scene />
                </div>
                <div className={`csv-veh im${it.guide ? " tall" : ""}`}>
                  <Image
                    key={`${img.src}-${isActive ? (replay[it.id] ?? 0) : "x"}`}
                    src={img.src}
                    alt={`${it.name} – ${it.model}`}
                    width={img.width}
                    height={img.height}
                    sizes="340px"
                  />
                </div>
                <div className="csv-gl">
                  <div className="csv-tag">
                    <i aria-hidden>{it.icon}</i>
                    {it.tag}
                  </div>
                  <h3>{it.name}</h3>
                  <p className="md">{it.model}</p>
                  {it.images.length > 1 && (
                    <div className="csv-tg" role="group" aria-label={`${it.name} option`}>
                      {it.images.map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          className={o.label === option ? "on" : ""}
                          aria-pressed={o.label === option}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOptions((s) => ({ ...s, [it.id]: o.label }));
                          }}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="csv-sp">
                    {hireSpecs(it).map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                  <div className="csv-ft">
                    <span translate="no">
                      {price.main}
                      {price.small && <small>{price.small}</small>}
                    </span>
                    <b aria-hidden>→</b>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="csv-nav">
          <button type="button" aria-label="Previous" onClick={() => (step(-1), hold(8000))}>
            ‹
          </button>
          <button type="button" aria-label="Next" onClick={() => (step(1), hold(8000))}>
            ›
          </button>
        </div>
      </div>
      {open && <HireForm item={open.item} option={open.option} onClose={closeForm} />}
    </section>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function addDays(v: string, add: number): Date {
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d + add);
}
const niceDate = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

function HireForm({ item: it, option: startOption, onClose }: { item: HireItem; option?: string; onClose: () => void }) {
  const money = useMoney();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [option, setOption] = useState(startOption);
  const [date, setDate] = useState("");
  const [days, setDays] = useState(1);
  const [bad, setBad] = useState<Set<string>>(new Set());
  const [done, setDone] = useState(false);
  const [today] = useState(() => isoDate(new Date()));
  const usd = dayUsd(it);
  const img = picture(it, option);
  const peopleLabel = it.guide ? "Group size" : it.riders ? "Riders" : "Passengers";

  useEffect(() => {
    const html = document.documentElement;
    const returnTo = document.querySelector<HTMLElement>(`.csv-card[data-id="${it.id}"]`);
    html.classList.add("csv-lock");
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      html.classList.remove("csv-lock");
      document.removeEventListener("keydown", onKey);
      returnTo?.focus({ preventScroll: true });
    };
  }, [onClose, it.id]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    const wrong = new Set(["d", "loc", "n", "w"].filter((k) => !val(k) || (k === "w" && val(k).replace(/\D/g, "").length < 7)));
    setBad(wrong);
    if (wrong.size) return;
    const start = addDays(val("d"), 0);
    const end = addDays(val("d"), days - 1);
    const lines = [
      "Hello Ceylon Explore Guide! I would like to book:",
      "",
      `${it.name} – ${it.model}${option ? ` (${option})` : ""}`,
      `Dates: ${niceDate(start)}${days > 1 ? ` to ${niceDate(end)}` : ""} (${days} day${days > 1 ? "s" : ""})`,
      `${it.guide ? "Start time" : "Pickup time"}: ${val("t")}`,
      `${peopleLabel}: ${val("p")}`,
      ...(it.guide ? [`Language: ${GUIDE_LANGUAGE}`] : []),
      `${it.guide ? "Meeting point" : "Pickup"}: ${val("loc")}`,
      "",
      `Name: ${val("n")}`,
      `WhatsApp: ${val("w")}`,
      ...(val("note") ? [`Notes: ${val("note")}`] : []),
      "",
      usd
        ? `Estimate: USD ${usd * days}${it.lkr ? ` (LKR ${(it.lkr * days).toLocaleString("en-US")}) – includes ${KM_PER_DAY * days} km, extra km LKR ${it.xkm}/km` : ""}`
        : "Please send me a quote.",
    ];
    track("Contact", undefined, { method: "WhatsApp", content_name: `Hire: ${it.name}` });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    setDone(true);
  };

  const field = (k: string) => (bad.has(k) ? "bad" : undefined);
  const clear = (k: string) => {
    if (!bad.has(k)) return;
    const next = new Set(bad);
    next.delete(k);
    setBad(next);
  };

  return createPortal(
    <div className="csv-mod open" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="csv-box" role="dialog" aria-modal="true" aria-label={`Book your ${it.name.toLowerCase()}`}>
        <button ref={closeRef} type="button" className="csv-x" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div className="csv-hero">
          <div className={`csv-stage${it.guide ? " tall" : ""}`}>
            <Scene />
            <div className="csv-hv">
              <Image key={img.src} src={img.src} alt={`${it.name} – ${it.model}`} width={img.width} height={img.height} sizes="(max-width: 900px) 80vw, 460px" />
            </div>
          </div>
          <div className="csv-info">
            <div className="csv-tag">
              <i aria-hidden>{it.icon}</i>
              {it.tag}
            </div>
            <h3>{it.name}</h3>
            <p className="md">{it.model}</p>
            <p className="ds">{it.description}</p>
            <ul className="csv-hl">
              {[...(it.lkr ? [`${KM_PER_DAY} km per day included`] : []), ...it.highlights].map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            {it.note && <div className="csv-note">ℹ️ {it.note}</div>}
          </div>
        </div>

        {done ? (
          <div className="csv-fm">
            <div className="csv-ok" role="status">
              <div style={{ fontSize: 48 }} aria-hidden>
                ✅
              </div>
              <b>Request ready on WhatsApp</b>
              <p>Just press send in WhatsApp – we will reply with availability and the best price.</p>
              <button type="button" className="csv-go" style={{ marginTop: 18 }} onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form className="csv-fm" noValidate onSubmit={submit}>
            <h4>Book your {it.name.toLowerCase()}</h4>
            <p className="sub">Choose your dates – we confirm availability and price on WhatsApp.</p>
            <div className="csv-g">
              <label>
                Start date
                <input type="date" name="d" min={today} className={field("d")} value={date} onChange={(e) => (setDate(e.target.value), clear("d"))} />
              </label>
              <label>
                Number of days
                <select name="days" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "day" : "days"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {it.guide ? "Start time" : "Pickup time"}
                <input type="time" name="t" defaultValue="08:00" />
              </label>
              <label>
                {peopleLabel}
                <select name="p" defaultValue={Math.min(2, it.pax)}>
                  {Array.from({ length: it.pax }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              {it.images.length > 1 && (
                <div className="full csv-seg" role="radiogroup" aria-label="Option">
                  {it.images.map((o) => (
                    <label key={o.label}>
                      <input type="radio" name="o" value={o.label} checked={o.label === option} onChange={() => setOption(o.label)} />
                      {o.label}
                    </label>
                  ))}
                </div>
              )}
              {it.guide && (
                <label className="full">
                  Guide language
                  <input name="lang" value={GUIDE_LANGUAGE} readOnly />
                </label>
              )}
              <label className="full">
                {it.guide ? "Meeting point" : "Pickup location"}
                <input name="loc" placeholder="Hotel name, city or airport" autoComplete="off" className={field("loc")} onInput={() => clear("loc")} />
              </label>
              <label>
                Your name
                <input name="n" autoComplete="name" className={field("n")} onInput={() => clear("n")} />
              </label>
              <label>
                WhatsApp number
                <input type="tel" name="w" placeholder="+44 7700 900123" autoComplete="tel" className={field("w")} onInput={() => clear("w")} />
              </label>
              <label className="full">
                <span>
                  {it.guide ? "Places you want to visit" : "Your plan / notes"} <span style={{ fontWeight: 400, color: "#8a9a96" }}>(optional)</span>
                </span>
                <textarea name="note" rows={2} placeholder="e.g. Kandy, Sigiriya and Ella" />
              </label>
            </div>

            <div className="csv-sum" translate="no">
              <div className="ln">
                <span>
                  {it.name}
                  {option ? ` · ${option}` : ""}
                </span>
                <span>
                  {days} day{days > 1 ? "s" : ""}
                </span>
              </div>
              {date && (
                <div className="ln">
                  <span>
                    📅 {niceDate(addDays(date, 0))}
                    {days > 1 ? ` → ${niceDate(addDays(date, days - 1))}` : ""}
                  </span>
                </div>
              )}
              {it.lkr && (
                <div className="ln">
                  <span>🛣️ {KM_PER_DAY * days} km included</span>
                  <span>+{money(extraKmUsd(it), "exact")} / extra km</span>
                </div>
              )}
              <div className="ln tt">
                <span>{usd ? "Estimated total" : "Price"}</span>
                <span>{usd ? money(usd * days, "whole") : "Confirmed on WhatsApp"}</span>
              </div>
            </div>
            <button type="submit" className="csv-go">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" aria-hidden>
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.1c-.2.7-1.4 1.3-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4z" />
              </svg>
              Request on WhatsApp
            </button>
            <p className="csv-err" role="alert">
              {bad.size ? "Please fill in the date, location, your name and WhatsApp number." : ""}
            </p>
            <p className="csv-fine">No payment now · Free to ask · Reply within a few hours</p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
