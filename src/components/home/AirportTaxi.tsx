"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { useMoney } from "@/components/currency/CurrencyProvider";
import {
  AIRPORTS,
  CITIES,
  driveTime,
  fare,
  findRoute,
  formatLkr,
  isAirport,
  MODES,
  OTHER_PLACE,
  quote,
  SEAT_LKR,
  SIM_LKR,
  stopCost,
  toUsd,
  VEHICLES,
  type Extra,
  type TripMode,
  type VehicleKey,
} from "@/lib/airport-taxi";
import { track } from "@/lib/tracking";
import "./airport-taxi.css";

// "Your ride in Sri Lanka, booked in a minute." – the airport taxi / private transfer form from
// the live home page (#taxi-booking). Three steps (trip → vehicle → your details); the last step
// opens WhatsApp with the booking request and the estimated price. Nothing is paid on the website.

const WHATSAPP = "94762719699";
const EXTRAS: { key: Extra; label: string; priceLkr?: number }[] = [
  { key: "seat", label: "👶 Child seat", priceLkr: SEAT_LKR },
  { key: "ret", label: "🔁 Return trip" },
  { key: "stop", label: "📸 Stop on the way" },
  { key: "sim", label: "📶 Local SIM + 1 month data", priceLkr: SIM_LKR },
];
const STEPS = ["Trip", "Vehicle", "Your details"];
const MODE_NAME: Record<TripMode, string> = { city: "City to city", pick: "Airport pickup", drop: "Airport drop" };

const todayIso = () => new Date().toISOString().slice(0, 10);

function fmtDate(v: string) {
  if (!v) return "";
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

type Field = "from" | "to" | "date" | "time" | "name" | "phone" | "email";

export default function AirportTaxi() {
  const money = useMoney();
  const usd = (lkr: number) => money(toUsd(lkr), "whole");

  const [step, setStep] = useState(1);
  const [mode, setModeState] = useState<TripMode>("city");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [flight, setFlight] = useState("");
  const [pax, setPax] = useState(2);
  const [veh, setVeh] = useState<VehicleKey>("car");
  const [extras, setExtras] = useState<Set<Extra>>(() => new Set());
  const [hours, setHours] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [bad, setBad] = useState<Set<Field>>(() => new Set());
  const [err1, setErr1] = useState("");
  const [err3, setErr3] = useState("");

  const cardRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  // No past dates. Set after mount so the server and browser HTML stay the same.
  useEffect(() => {
    if (dateRef.current) dateRef.current.min = todayIso();
  }, []);

  // The taxi drives across the whole road: the animation needs the road's width.
  useEffect(() => {
    const rd = roadRef.current;
    if (!rd) return;
    const size = () => rd.style.setProperty("--rw", `${rd.clientWidth}px`);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(rd);
    return () => ro.disconnect();
  }, []);

  const clearBad = (f: Field) =>
    setBad((b) => {
      if (!b.has(f)) return b;
      const n = new Set(b);
      n.delete(f);
      return n;
    });

  /** Change the trip type, keeping the chosen city and airport where they fit (same as live). */
  function setMode(m: TripMode) {
    const city = isAirport(from) ? to : from;
    const air = isAirport(from) ? from : isAirport(to) ? to : AIRPORTS[0];
    if (m === "pick") {
      setFrom(air);
      setTo(city);
    } else if (m === "drop") {
      setTo(air);
      setFrom(city);
    } else {
      if (isAirport(from)) setFrom("");
      if (isAirport(to)) setTo("");
    }
    setModeState(m);
    // A filled-in airport is no longer an error.
    if (m === "pick") clearBad("from");
    if (m === "drop") clearBad("to");
  }

  function swap() {
    if (mode === "city") {
      setFrom(to);
      setTo(from);
    } else setMode(mode === "pick" ? "drop" : "pick");
  }

  function changePax(n: number) {
    setPax(n);
    // The chosen vehicle is too small: take the first one that fits.
    if ((VEHICLES.find((v) => v.key === veh)?.max ?? 0) < n) {
      const next = VEHICLES.find((v) => v.max >= n);
      if (next) setVeh(next.key);
    }
  }

  function toggleExtra(x: Extra) {
    setExtras((e) => {
      const n = new Set(e);
      if (n.has(x)) n.delete(x);
      else n.add(x);
      return n;
    });
  }

  const route = findRoute(from, to);
  const q = useMemo(() => quote(from, to, veh, extras, hours), [from, to, veh, extras, hours]);

  function go(n: number) {
    setStep(n);
    // Bring the top of the form into view, like the live site.
    const card = cardRef.current;
    if (!card) return;
    const top = card.getBoundingClientRect().top;
    const off = 90;
    if (top < off - 10 || top > window.innerHeight * 0.4) window.scrollTo({ top: Math.max(0, top + window.scrollY - off), behavior: "auto" });
  }

  /** Mark empty / invalid fields; true when all are fine. */
  function need(fields: [Field, string, ("email" | "tel")?][]) {
    const wrong = new Set(bad);
    let ok = true;
    for (const [f, raw, type] of fields) {
      const v = raw.trim();
      const b = !v || (type === "email" && !/^\S+@\S+\.\S+$/.test(v)) || (type === "tel" && v.replace(/\D/g, "").length < 7);
      if (b) {
        wrong.add(f);
        ok = false;
      } else wrong.delete(f);
    }
    setBad(wrong);
    return ok;
  }

  function continueToVehicle() {
    if (!need([["from", from], ["to", to], ["date", date], ["time", time]])) {
      setErr1("Please fill in the pickup, drop-off, date and time.");
      return;
    }
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setErr1("Pickup and drop-off cannot be the same.");
      setBad((b) => new Set(b).add("to"));
      return;
    }
    setErr1("");
    go(2);
  }

  const vehicleName = VEHICLES.find((v) => v.key === veh)?.name ?? "";
  const tripRows: [string, string][] = [
    ["Trip", MODE_NAME[mode]],
    ["From", from],
    ["To", to],
    ["Date & time", `${fmtDate(date)} at ${time}`],
    ...(mode !== "city" && flight.trim() ? [["Flight", flight.trim().toUpperCase()] as [string, string]] : []),
    ["Passengers", String(pax)],
    ["Vehicle", vehicleName],
  ];
  const extraNames = EXTRAS.filter((x) => extras.has(x.key)).map((x) =>
    x.key === "seat" ? "Child seat" : x.key === "ret" ? "Return trip" : x.key === "stop" ? `Stop on the way (${hours} h)` : "Local SIM",
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!need([["name", name], ["phone", phone, "tel"], ["email", email, "email"]])) {
      setErr3("Please enter your name, WhatsApp number and a valid email.");
      return;
    }
    setErr3("");
    const rows = [...tripRows, ["Name", name.trim()], ["WhatsApp", phone.trim()], ["Email", email.trim()]];
    if (notes.trim()) rows.push(["Notes", notes.trim()]);
    let msg = `Hello Ceylon Explore Guide! I would like to book a transfer:\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}`;
    if (q) {
      msg += `\n\nPrice estimate:\n${q.lines.map(([l, lkr]) => `- ${l}: ${formatLkr(lkr)}`).join("\n")}`;
      msg += `\nEstimated total: USD ${q.totalUsd} (${formatLkr(q.totalLkr)})`;
    } else {
      if (extraNames.length) msg += `\nExtras: ${extraNames.join(", ")}`;
      msg += "\n\nPrice: please send a quote.";
    }
    track("Contact", undefined, { method: "WhatsApp", content_name: `Transfer: ${from} → ${to}` });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    go(4);
  }

  const cls = (f: Field) => (bad.has(f) ? "bad" : undefined);
  const fromIsAir = mode === "pick";
  const toIsAir = mode === "drop";

  return (
    <div id="taxi-booking">
      <section className="ctx" id="airport-taxi">
        <div className="ctx-in">
          <div className="ctx-l">
            <span className="ctx-eye">🚕 Sri Lanka Airport Taxi &amp; Private Transfers</span>
            <h2>
              Your ride in Sri Lanka, <em>booked in a minute.</em>
            </h2>
            <p className="ctx-lead">
              Private taxi from Colombo Airport (CMB) or Mattala Airport (HRI) to any city, beach or hotel – or between any two towns on
              the island. See your fare instantly, pay the driver on arrival and travel with a friendly English-speaking driver in a clean,
              air-conditioned car or van.
            </p>
            <Road roadRef={roadRef} />
            <ul className="ctx-ben">
              <li>
                <b>✈️ Flight tracking</b>
                <span>We follow your flight and adjust the pickup time.</span>
              </li>
              <li>
                <b>🪧 Meet &amp; greet</b>
                <span>Your driver waits at arrivals with a name board.</span>
              </li>
              <li>
                <b>💵 Fixed price</b>
                <span>No meter and no surprises – price agreed in advance.</span>
              </li>
              <li>
                <b>💬 WhatsApp support</b>
                <span>Quick replies from our local team.</span>
              </li>
            </ul>
            <div className="ctx-air">
              <span>✈ Bandaranaike Int&apos;l (CMB)</span>
              <span>✈ Mattala Int&apos;l (HRI)</span>
              <span>📍 35+ cities &amp; beaches</span>
            </div>
          </div>

          <div className="ctx-card" ref={cardRef}>
            <div className="ctx-steps">
              {STEPS.map((label, i) => {
                const k = i + 1;
                const on = k === step || (step === 4 && k === 3);
                return (
                  <StepDot key={label} k={k} label={label} on={on} done={k < step} last={k === STEPS.length} />
                );
              })}
            </div>

            <form className="ctx-form" noValidate onSubmit={submit}>
              {step === 1 && (
                <div className="ctx-step on">
                  <div className="ctx-tabs" role="tablist">
                    {MODES.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        role="tab"
                        aria-selected={mode === m.key}
                        className={`ctx-tab${mode === m.key ? " on" : ""}`}
                        onClick={() => setMode(m.key)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="ctx-f">
                    <span className="ctx-lbl">From</span>
                    <PlaceInput
                      name="from"
                      value={from}
                      icon={fromIsAir ? "✈️" : "📍"}
                      placeholder={fromIsAir ? "Choose airport" : "City, hotel or address"}
                      options={fromIsAir ? AIRPORTS : [...CITIES, OTHER_PLACE]}
                      bad={bad.has("from")}
                      onChange={(v) => {
                        setFrom(v);
                        clearBad("from");
                      }}
                    />
                  </div>
                  <div className="ctx-f">
                    <button type="button" className="ctx-swap" title="Swap" aria-label="Swap pickup and drop-off" onClick={swap}>
                      ⇅
                    </button>
                    <span className="ctx-lbl">To</span>
                    <PlaceInput
                      name="to"
                      value={to}
                      icon={toIsAir ? "✈️" : "📍"}
                      placeholder={toIsAir ? "Choose airport" : "City, hotel or address"}
                      options={toIsAir ? AIRPORTS : [...CITIES, OTHER_PLACE]}
                      bad={bad.has("to")}
                      onChange={(v) => {
                        setTo(v);
                        clearBad("to");
                      }}
                    />
                  </div>
                  <div className={`ctx-route${from && to && from !== to ? " on" : ""}`} aria-live="polite">
                    {route ? (
                      <>
                        🛣️ About <b>{Math.round(route.km)} km</b> · {driveTime(route.min)} drive{route.motorway ? " · via expressway" : ""}
                      </>
                    ) : (
                      "🏨 Custom address – we will confirm the price on WhatsApp."
                    )}
                  </div>
                  <div className="ctx-row">
                    <div className="ctx-f">
                      <span className="ctx-lbl">Pickup date</span>
                      <div className="ctx-in2">
                        <span className="ic">📅</span>
                        <input
                          ref={dateRef}
                          type="date"
                          name="date"
                          aria-label="Pickup date"
                          className={cls("date")}
                          value={date}
                          onChange={(e) => {
                            setDate(e.target.value);
                            clearBad("date");
                          }}
                        />
                      </div>
                    </div>
                    <div className="ctx-f">
                      <span className="ctx-lbl">Pickup time</span>
                      <div className="ctx-in2">
                        <span className="ic">🕒</span>
                        <input
                          type="time"
                          name="time"
                          aria-label="Pickup time"
                          className={cls("time")}
                          value={time}
                          onChange={(e) => {
                            setTime(e.target.value);
                            clearBad("time");
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="ctx-row">
                    {mode !== "city" && (
                      <div className="ctx-f ctx-flight">
                        <span className="ctx-lbl">Flight no.</span>
                        <div className="ctx-in2">
                          <span className="ic">🛫</span>
                          <input name="flight" aria-label="Flight number" placeholder="e.g. EK 650" value={flight} onChange={(e) => setFlight(e.target.value)} />
                        </div>
                      </div>
                    )}
                    <div className="ctx-f">
                      <span className="ctx-lbl">Passengers</span>
                      <div className="ctx-in2">
                        <span className="ic">👥</span>
                        <select name="pax" aria-label="Passengers" value={pax} onChange={(e) => changePax(Number(e.target.value))}>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? "passenger" : "passengers"}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="ctx-err" role="alert">
                    {err1}
                  </div>
                  <button type="button" className="ctx-btn" onClick={continueToVehicle}>
                    Continue →
                  </button>
                  <div className="ctx-ok">
                    <span>Fixed price</span>
                    <span>Free cancellation 24h before</span>
                    <span>Pay the driver on arrival</span>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="ctx-step on">
                  <span className="ctx-lbl">Choose your vehicle</span>
                  <div className="ctx-veh" role="radiogroup" aria-label="Vehicle">
                    {VEHICLES.map((v) => {
                      const fits = v.max >= pax;
                      return (
                        <label key={v.key} className={fits ? undefined : "dis"}>
                          <input type="radio" name="veh" value={v.name} checked={veh === v.key} disabled={!fits} onChange={() => setVeh(v.key)} />
                          <span className="vi">{v.icon}</span>
                          <span>
                            <b>{v.name}</b>
                            <small>
                              Up to {v.max} passengers · {v.bags} large bags
                            </small>
                          </span>
                          <em className="ctx-p" translate="no">
                            {route ? (
                              <>
                                {money(toUsd(fare(v.key, route.km)) + (route.toll ? toUsd(route.toll) : 0), "whole")}
                                <small>one way</small>
                              </>
                            ) : (
                              "On request"
                            )}
                          </em>
                        </label>
                      );
                    })}
                  </div>
                  <span className="ctx-lbl">Extras (optional)</span>
                  <div className="ctx-ex">
                    {EXTRAS.map((x) => (
                      <label key={x.key}>
                        <input type="checkbox" name="ex" value={x.key} checked={extras.has(x.key)} onChange={() => toggleExtra(x.key)} />
                        {x.label}
                        {x.priceLkr ? (
                          <i className="xp" translate="no">
                            +{usd(x.priceLkr)}
                          </i>
                        ) : null}
                      </label>
                    ))}
                  </div>
                  <div className={`ctx-hrs${extras.has("stop") ? " on" : ""}`}>
                    <span>Stop duration:</span>
                    <select name="hrs" aria-label="Stop duration" value={hours} onChange={(e) => setHours(Number(e.target.value))}>
                      {[1, 2, 3, 4, 5].map((h) => (
                        <option key={h} value={h}>
                          {h} {h === 1 ? "hour" : "hours"}
                        </option>
                      ))}
                    </select>
                    <span className="xp" translate="no">
                      +{usd(stopCost(veh, hours))}
                    </span>
                  </div>
                  <div className="ctx-tot">
                    <span>
                      Estimated total
                      <small className="ctx-totn">
                        {q ? (q.route.toll ? "Incl. expressway tolls" : "All-inclusive estimate") : "Custom address – price confirmed on WhatsApp"}
                      </small>
                    </span>
                    <b className="ctx-totv" translate="no">
                      {q ? money(q.totalUsd, "whole") : "On request"}
                    </b>
                  </div>
                  <button type="button" className="ctx-btn" onClick={() => go(3)}>
                    Continue →
                  </button>
                  <button type="button" className="ctx-back" onClick={() => go(1)}>
                    ← Back
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="ctx-step on">
                  <div className="ctx-f">
                    <span className="ctx-lbl">Full name</span>
                    <div className="ctx-in2">
                      <span className="ic">👤</span>
                      <input
                        name="name"
                        aria-label="Full name"
                        placeholder="Your full name"
                        autoComplete="name"
                        className={cls("name")}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearBad("name");
                        }}
                      />
                    </div>
                  </div>
                  <div className="ctx-row">
                    <div className="ctx-f">
                      <span className="ctx-lbl">Mobile (WhatsApp)</span>
                      <div className="ctx-in2">
                        <span className="ic">📱</span>
                        <input
                          type="tel"
                          name="phone"
                          aria-label="Mobile (WhatsApp)"
                          placeholder="+44 7700 900123"
                          autoComplete="tel"
                          className={cls("phone")}
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            clearBad("phone");
                          }}
                        />
                      </div>
                    </div>
                    <div className="ctx-f">
                      <span className="ctx-lbl">Email</span>
                      <div className="ctx-in2">
                        <span className="ic">✉️</span>
                        <input
                          type="email"
                          name="email"
                          aria-label="Email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          className={cls("email")}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearBad("email");
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="ctx-f">
                    <span className="ctx-lbl">Notes (optional)</span>
                    <textarea
                      name="notes"
                      aria-label="Notes"
                      placeholder="Hotel name, number of bags, special requests…"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <div className="ctx-sum">
                    {tripRows.map(([k, v], i) => (
                      <span key={k}>
                        {i > 0 && <br />}
                        <b>{k}:</b> {v}
                      </span>
                    ))}
                    {q ? (
                      <>
                        {q.lines.map(([l, lkr]) => (
                          <div className="ln" key={l}>
                            <span>{l}</span>
                            <span translate="no">{usd(lkr)}</span>
                          </div>
                        ))}
                        <div className="ln">
                          <b>Estimated total</b>
                          <b translate="no">{money(q.totalUsd, "whole")}</b>
                        </div>
                      </>
                    ) : (
                      <>
                        {extraNames.length > 0 && (
                          <>
                            <br />
                            <b>Extras:</b> {extraNames.join(", ")}
                          </>
                        )}
                        <div className="ln">
                          <b>Price</b>
                          <b>Confirmed on WhatsApp</b>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="ctx-err" role="alert">
                    {err3}
                  </div>
                  <button type="submit" className="ctx-btn">
                    Send booking request 💬
                  </button>
                  <button type="button" className="ctx-back" onClick={() => go(2)}>
                    ← Back
                  </button>
                </div>
              )}

              {step === 4 && (
                <div className="ctx-step on">
                  <div className="ctx-done">
                    <div className="big">✅</div>
                    <h3>Request ready!</h3>
                    <p>
                      WhatsApp has opened with your booking details and estimated price – just press <b>send</b>. We will confirm your fixed
                      price and driver details.
                    </p>
                    <button type="button" className="ctx-back" onClick={() => go(1)}>
                      Book another ride
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

function StepDot({ k, label, on, done, last }: { k: number; label: string; on: boolean; done: boolean; last: boolean }) {
  const cls = [on && "on", done && "done"].filter(Boolean).join(" ") || undefined;
  return (
    <>
      <div className={cls}>
        <i>{k}</i>
        <span>{label}</span>
      </div>
      {!last && <hr />}
    </>
  );
}

/** Text box with the live site's place suggestions (airports, cities, "Other hotel / address"). */
function PlaceInput({
  name,
  value,
  icon,
  placeholder,
  options,
  bad,
  onChange,
}: {
  name: string;
  value: string;
  icon: string;
  placeholder: string;
  options: readonly string[];
  bad: boolean;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(-1);
  const [typeOwn, setTypeOwn] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `ctx-sug-${name}`;

  const q = value.trim().toLowerCase();
  const items = (options.includes(value) ? options : options.filter((x) => !q || x.toLowerCase().includes(q) || x === OTHER_PLACE)).slice(0, 45);

  function choose(v: string) {
    setOpen(false);
    setIdx(-1);
    if (v === OTHER_PLACE) {
      onChange("");
      setTypeOwn(true);
      inputRef.current?.focus();
      // Focusing opens the list again; close it so the visitor can type.
      setTimeout(() => setOpen(false), 0);
    } else onChange(v);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (!open || !items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setIdx((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
    } else if (e.key === "Enter" && idx > -1) {
      e.preventDefault();
      choose(items[idx]);
    } else if (e.key === "Escape") setOpen(false);
  }

  return (
    <div className="ctx-in2">
      <span className="ic">{icon}</span>
      <input
        ref={inputRef}
        name={name}
        autoComplete="off"
        role="combobox"
        aria-controls={listId}
        aria-expanded={open && items.length > 0}
        aria-autocomplete="list"
        aria-label={name === "from" ? "Pickup" : "Drop-off"}
        placeholder={typeOwn && !value ? "Type your hotel name or address" : placeholder}
        className={bad ? "bad" : undefined}
        value={value}
        onFocus={() => {
          setOpen(true);
          setIdx(-1);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setIdx(-1);
        }}
        onKeyDown={onKey}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      <div className={`ctx-sug${open && items.length ? " open" : ""}`} role="listbox" id={listId}>
        {items.map((x, i) => {
          const air = isAirport(x);
          return (
            <div
              key={x}
              role="option"
              aria-selected={i === idx}
              className={i === idx ? "act" : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(x);
              }}
            >
              {air ? "✈️" : x === OTHER_PLACE ? "🏨" : "📍"} {x}
              {air && <small>Airport</small>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Road({ roadRef }: { roadRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="ctx-road" aria-hidden="true" ref={roadRef}>
      <div className="ctx-sky" />
      <span className="ctx-palm">🌴</span>
      <span className="ctx-palm" style={{ animationDelay: "-4.5s" }}>
        🌴
      </span>
      <span className="ctx-plane">✈️</span>
      <span className="ctx-pin">📍</span>
      <div className="ctx-lane" />
      <div className="ctx-taxi">
        <svg viewBox="0 0 150 66">
          <defs>
            <linearGradient id="ctxB" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd65c" />
              <stop offset="1" stopColor="#f5b51c" />
            </linearGradient>
            <pattern id="ctxC" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="#fff" />
              <rect width="4" height="4" fill="#0b1a2a" />
              <rect x="4" y="4" width="4" height="4" fill="#0b1a2a" />
            </pattern>
            <linearGradient id="ctxL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff6c2" stopOpacity=".7" />
              <stop offset="1" stopColor="#fff6c2" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="141,37 150,30 150,48 141,42" fill="url(#ctxL)" />
          <path d="M40 30 L54 13 Q57 10 62 10 H96 Q101 10 104 13 L121 30 Z" fill="url(#ctxB)" />
          <path d="M49 29 L58 16 H77 V29 Z" fill="#bfe7f5" />
          <path d="M81 16 H98 L110 29 H81 Z" fill="#a9dcef" />
          <rect x="66" y="1" width="28" height="10" rx="3" fill="#0b1a2a" />
          <text x="80" y="8.6" fontSize="6.6" fontFamily="Arial,sans-serif" fontWeight="700" fill="#ffd65c" textAnchor="middle">
            TAXI
          </text>
          <rect x="6" y="29" width="138" height="24" rx="10" fill="url(#ctxB)" />
          <rect x="10" y="38" width="130" height="6" fill="url(#ctxC)" />
          <line x1="79" y1="30" x2="79" y2="52" stroke="#d99a12" strokeWidth="1.2" />
          <rect x="137" y="33" width="7" height="5" rx="2" fill="#fff6c2" />
          <rect x="6" y="33" width="5" height="5" rx="2" fill="#fd4c5c" />
          {[40, 112].map((cx) => (
            <g className="wh" key={cx}>
              <circle cx={cx} cy="53" r="10.5" fill="#16212b" />
              <circle cx={cx} cy="53" r="4.6" fill="#cfd8de" />
              <path d={`M${cx} 45.5v15M${cx - 7.5} 53h15`} stroke="#7c8a95" strokeWidth="1.6" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
