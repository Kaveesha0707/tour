"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { leaveDelay, track } from "@/lib/tracking";
import { ChargedInUsd, useMoney } from "@/components/currency/CurrencyProvider";
import { formatExactPrice } from "@/lib/format";
import { whatsappHref } from "@/lib/site";
import { CheckIcon } from "@/components/icons";
import { Calendar, PayChoice, QuoteButton, Stepper, StickyBar, SummaryRow, niceDate, scrollToId } from "@/components/product/booking/ui";
import { FORESTS, SL_MAP, mapX, mapY } from "./mapData";

// Udawalawe safari booking (product 6066), rebuilt from the live site's custom booking script.
// Prices are set in LKR on the live site and shown in USD at 1 USD = LKR 330.

const LKR_PER_USD = 330;
/** [private jeep price, shared seat price per adult] in LKR */
const SAFARI_LKR: Record<Hours, [number, number]> = { 3: [12000, 5000], 4: [16000, 6000], 7: [22000, 10000] };
const MEAL_LKR = 2000;
const TICKET_ADULT_USD = 42;
const TICKET_CHILD_USD = 21;
const START_TIMES: Record<Hours, number[]> = { 3: [7, 11, 15], 4: [6, 10, 14], 7: [6, 10] };
const HOURS_TEXT: Record<Hours, string> = {
  3: "A short game drive that fits easily into a travel day.",
  4: "More time to reach the reservoir and the quieter parts of the park.",
  7: "A long, unhurried day in the park. You can add a meal.",
};
const JEEP_SEATS = 7;
const MAX_GUESTS = 42;

type Hours = 3 | 4 | 7;
type Jeep = "private" | "shared";

type State = {
  jeep: Jeep;
  hours: Hours | null;
  adults: number;
  children: number;
  under6: number;
  meal: boolean;
  tickets: boolean;
  noJoin: "move" | "refund";
  date: string | null;
  time: number | null;
  pickup: "udawalawe" | "other";
  hotel: string;
  otherPlace: string;
  deposit: boolean;
  /** Set when "Book now" was pressed with something missing. */
  missing: boolean;
};

const lkrToUsd = (lkr: number) => Math.round((lkr / LKR_PER_USD) * 100) / 100;
const clock = (h: number) => `${h % 12 || 12}:00 ${h >= 12 ? "PM" : "AM"}`;
/** WhatsApp quotes stay in US dollars, the currency the booking is charged in. */
const usdText = (n: number) => formatExactPrice(n);

function jeepsNeeded(s: State) {
  return s.jeep === "private" ? Math.min(6, Math.max(1, Math.ceil((s.adults + s.children + s.under6) / JEEP_SEATS))) : 1;
}

function totals(s: State) {
  if (!s.hours) return null;
  const guests = s.adults + s.children + s.under6;
  const [priv, seat] = SAFARI_LKR[s.hours];
  let total = s.jeep === "private" ? lkrToUsd(priv) * jeepsNeeded(s) : lkrToUsd(seat) * s.adults;
  if (s.meal) total += lkrToUsd(MEAL_LKR) * guests;
  if (s.tickets) total += TICKET_ADULT_USD * s.adults + TICKET_CHILD_USD * s.children;
  total = Math.round(total * 100) / 100;
  const now = s.deposit ? Math.round(total * 50) / 100 : total;
  return { total, now, later: Math.round((total - now) * 100) / 100 };
}

function guestText(s: State) {
  const parts = [`${s.adults} adult${s.adults === 1 ? "" : "s"}`];
  if (s.children) parts.push(`${s.children} ${s.children === 1 ? "child" : "children"} (5-11)`);
  if (s.under6) parts.push(`${s.under6} under 5`);
  return parts.join(", ");
}

function safariText(s: State) {
  if (!s.hours) return null;
  const j = jeepsNeeded(s);
  return `${s.hours} hours · ${s.jeep === "private" ? (j > 1 ? `${j} private jeeps` : "Private jeep") : "Shared jeep"}`;
}

type Ctx = { s: State; set: (patch: Partial<State>) => void; productId: number; productName: string; bookUrl: string };
const SafariContext = createContext<Ctx | null>(null);

function useSafari() {
  const c = useContext(SafariContext);
  if (!c) throw new Error("useSafari must be used inside <SafariProvider>");
  return c;
}

export function SafariProvider({ children, productId, productName, bookUrl }: { children: ReactNode; productId: number; productName: string; bookUrl: string }) {
  const [s, setS] = useState<State>({
    jeep: "private",
    hours: null,
    adults: 1,
    children: 0,
    under6: 0,
    meal: false,
    tickets: false,
    noJoin: "move",
    date: null,
    time: null,
    pickup: "udawalawe",
    hotel: "",
    otherPlace: "",
    deposit: false,
    missing: false,
  });

  const value = useMemo<Ctx>(
    () => ({
      s,
      productId,
      productName,
      bookUrl,
      set: (patch) =>
        setS((prev) => {
          const next = { ...prev, ...patch };
          // A shared jeep has 7 seats.
          if (next.jeep === "shared") {
            while (next.adults + next.children + next.under6 > JEEP_SEATS) {
              if (next.under6) next.under6--;
              else if (next.children) next.children--;
              else next.adults--;
            }
          }
          // Start times depend on the safari length.
          if (next.hours && next.time !== null && !START_TIMES[next.hours].includes(next.time)) next.time = null;
          return next;
        }),
    }),
    [s, productId, productName, bookUrl],
  );

  return <SafariContext.Provider value={value}>{children}</SafariContext.Provider>;
}

// ---------------------------------------------------------------------------
// Option cards

function OptionCard({
  on,
  onClick,
  title,
  text,
  price,
  tag,
}: {
  on: boolean;
  onClick: () => void;
  title: string;
  text?: string;
  price?: string;
  tag?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`relative flex h-full flex-col rounded-xl border bg-white p-4 text-left transition ${
        on ? "border-2 border-teal-dark bg-mint" : "border-[#e3ebe9] hover:border-teal-dark"
      }`}
    >
      {tag && (
        <em className="absolute -top-3.5 left-3 rounded-full bg-teal-dark px-2.5 py-0.5 text-sm not-italic text-white">{tag}</em>
      )}
      <span
        className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full ${
          on ? "bg-teal-dark text-white" : "border-2 border-[#c9d3d1]"
        }`}
      >
        {on && <CheckIcon className="h-3 w-3" />}
      </span>
      <b className="pr-7 text-base font-bold text-deep">{title}</b>
      {text && <span className="mt-1 pr-5 text-[13.5px] leading-snug text-[#5d6f6b]">{text}</span>}
      {price && <i className="mt-auto pt-2 text-[15px] font-bold not-italic text-teal-dark">{price}</i>}
    </button>
  );
}

function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <h3 className="mb-4 mt-9 flex items-baseline gap-2 text-[22px] font-extrabold text-deep">
      {children}
      {hint && <small className="text-[13px] font-medium text-muted">{hint}</small>}
    </h3>
  );
}

/** "Choose your safari", guests, meal, tickets and the shared-jeep rule. */
export function SafariOptions() {
  const usd = useMoney();
  const { s, set } = useSafari();
  const priv = s.jeep === "private";
  const guests = s.adults + s.children + s.under6;
  const maxGuests = priv ? MAX_GUESTS : JEEP_SEATS;
  const jeeps = jeepsNeeded(s);
  let note = "";
  if (s.hours && priv && jeeps > 1) note = `Your group needs ${jeeps} private jeeps. Each jeep takes up to 7 people.`;
  else if (s.hours && priv) note = "One private jeep takes up to 7 people. We add another jeep for bigger groups.";
  else if (s.hours && !priv && guests >= JEEP_SEATS) note = "A shared jeep has up to 7 seats. Choose a private jeep for a bigger group.";

  return (
    <div id="choose-safari" className="scroll-mt-28">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#eef2f1] p-1.5" role="group" aria-label="Jeep type">
        {(["private", "shared"] as const).map((j) => (
          <button
            key={j}
            type="button"
            aria-pressed={s.jeep === j}
            onClick={() => set({ jeep: j })}
            className={`rounded-xl px-2 py-2.5 text-center transition ${s.jeep === j ? "bg-white shadow-md" : "text-[#4d5f5b]"}`}
          >
            <b className="block text-[15.5px] font-bold text-deep">{j === "private" ? "Private jeep" : "Shared jeep"}</b>
            <small className="block text-xs text-[#5d6f6b]">{j === "private" ? "Only your group" : "Share with other travellers"}</small>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {([3, 4, 7] as const).map((h) => (
          <OptionCard
            key={h}
            on={s.hours === h}
            onClick={() => set({ hours: h })}
            title={`${h} hours`}
            text={HOURS_TEXT[h]}
            price={priv ? `${usd(lkrToUsd(SAFARI_LKR[h][0]))} per jeep` : `${usd(lkrToUsd(SAFARI_LKR[h][1]))} per adult`}
            tag={h === 4 ? "Recommended" : undefined}
          />
        ))}
      </div>
      {!priv && (
        <p className="mt-3 rounded-xl bg-mint px-4 py-3 text-[13.5px] text-deep">
          Shared jeep: adults pay the seat price. Children travel free in the jeep and only pay for tickets and meals.
        </p>
      )}

      <div id="guests" className="scroll-mt-28">
        <SectionTitle hint="How many people are coming?">Guests</SectionTitle>
        <div className="divide-y divide-[#eef2f1] rounded-2xl border border-[#e3ebe9] px-4">
          <Stepper label="Adults" hint="Age 12 and over" value={s.adults} min={1} max={s.adults + maxGuests - guests} onChange={(v) => set({ adults: v })} />
          <Stepper label="Children" hint="Age 5 to 11" value={s.children} min={0} max={s.children + maxGuests - guests} onChange={(v) => set({ children: v })} />
          <Stepper label="Under 5" hint="Free in the jeep and the park" value={s.under6} min={0} max={s.under6 + maxGuests - guests} onChange={(v) => set({ under6: v })} />
        </div>
        {note && <p className="mt-2 text-[13px] text-muted">{note}</p>}
      </div>

      <SectionTitle hint="Optional">Meal in the park</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <OptionCard on={!s.meal} onClick={() => set({ meal: false })} title="No meal" text="Bring your own snacks." />
        <OptionCard
          on={s.meal}
          onClick={() => set({ meal: true })}
          title="Add a meal"
          text="A meal served during the safari, for everyone in your group."
          price={`${usd(lkrToUsd(MEAL_LKR))} per person`}
        />
      </div>

      <SectionTitle hint="Optional">Entry tickets</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        <OptionCard on={!s.tickets} onClick={() => set({ tickets: false })} title="Pay at the gate" text="Buy your tickets yourself at the park entrance." />
        <OptionCard
          on={s.tickets}
          onClick={() => set({ tickets: true })}
          title="Include entry tickets"
          text={`National park and Elephant Transit Home. Children 5 to 11 pay ${usd(TICKET_CHILD_USD)}, under 5 go free.`}
          price={`${usd(TICKET_ADULT_USD)} per adult`}
        />
      </div>

      {!priv && (
        <>
          <SectionTitle>If no one else joins your shared jeep that day</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            <OptionCard on={s.noJoin === "move"} onClick={() => set({ noJoin: "move" })} title="Move me to another day" text="We offer you the nearest day with other travellers." />
            <OptionCard on={s.noJoin === "refund"} onClick={() => set({ noJoin: "refund" })} title="Cancel with a full refund" text="You get all your money back." />
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pick-up map and transfer request

export type PickupPoint = { n: string; a: number; o: number };
export type PickupGroup = { title: string; places: string[] };

export function SafariPickup({ main, points, groups }: { main: PickupPoint; points: PickupPoint[]; groups: PickupGroup[] }) {
  const { s, set } = useSafari();
  const [hover, setHover] = useState<string | null>(null);
  const active = hover ?? (s.pickup === "other" ? s.otherPlace : null);
  const mx = mapX(main.o);
  const my = mapY(main.a);

  return (
    <div className="grid gap-5 md:grid-cols-[270px_1fr]">
      <div className="self-start rounded-2xl bg-[#eef6f5] p-4">
        <svg viewBox={`0 0 ${SL_MAP.W} ${SL_MAP.H}`} className="mx-auto w-full max-w-[240px]" role="img" aria-label="Map of Sri Lanka showing Udawalawe National Park and the pick-up areas">
          <defs>
            <clipPath id="sl-clip">
              <path d={SL_MAP.d} />
            </clipPath>
            <filter id="sl-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="11" />
            </filter>
            <linearGradient id="sl-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eef4e2" />
              <stop offset="1" stopColor="#e3efd6" />
            </linearGradient>
          </defs>
          <path d={SL_MAP.d} fill="url(#sl-grad)" />
          <g clipPath="url(#sl-clip)">
            <g filter="url(#sl-blur)">
              {FORESTS.map(([lat, lng, ry, rx, fill, op], i) => (
                <ellipse key={i} cx={mapX(lng)} cy={mapY(lat)} rx={(rx * SL_MAP.S * SL_MAP.K).toFixed(1)} ry={(ry * SL_MAP.S).toFixed(1)} fill={fill} opacity={op} />
              ))}
            </g>
          </g>
          <path d={SL_MAP.d} fill="none" stroke="#7fae96" strokeWidth="1.3" strokeLinejoin="round" />
          {points.map((p) => (
            <circle
              key={p.n}
              cx={mapX(p.o)}
              cy={mapY(p.a)}
              r={active === p.n ? 5 : 3.4}
              fill={active === p.n ? "#ff5060" : "#00a389"}
              stroke="#fff"
              strokeWidth="1.4"
            />
          ))}
          <circle cx={mx} cy={my} r="12.5" fill="#fff" stroke="#ff5060" strokeWidth="2.4" />
          <text x={mx} y={my + 4.6} textAnchor="middle" fontSize="13">
            🐘
          </text>
          <rect x={mx - 84} y={my - 15} width="67" height="25" rx="6" fill="#fff" stroke="#f3c9cd" strokeWidth=".8" />
          <text textAnchor="end" fontSize="7.4" fontWeight="700" fill="#12332e">
            <tspan x={mx - 21} y={my - 4.5}>
              Udawalawe
            </tspan>
            <tspan x={mx - 21} y={my + 5.5}>
              National Park
            </tspan>
          </text>
          {active &&
            points
              .filter((p) => p.n === active)
              .map((p) => (
                <text key="tip" x={Math.max(30, Math.min(SL_MAP.W - 30, mapX(p.o)))} y={mapY(p.a) - 8} textAnchor="middle" fontSize="9" fontWeight="700" fill="#12332e">
                  {p.n}
                </text>
              ))}
        </svg>
        <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>🐘 Safari park</span>
          <span className="flex items-center gap-1">
            <i className="h-2 w-2 rounded-full bg-[#00a389]" />
            Pick-up locations
          </span>
          <span className="flex items-center gap-1">
            <i className="h-2 w-2 rounded-full bg-[#7fb36a]" />
            Forests
          </span>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-3 rounded-2xl border border-[#e3ebe9] p-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fdecee] text-xl">🐘</span>
          <span>
            <b className="block text-[15.5px] font-bold text-deep">{main.n}</b>
            <small className="text-[13px] text-muted">Southern Sri Lanka · known for wild elephants</small>
          </span>
        </div>
        {groups.map((g) => (
          <div key={g.title} className="mt-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.08em] text-[#5d6f6b]">{g.title}</h4>
            <ul className="flex flex-wrap gap-2">
              {g.places.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onMouseEnter={() => setHover(p)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(p)}
                    onBlur={() => setHover(null)}
                    onClick={() => set({ pickup: "other", otherPlace: p })}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                      s.pickup === "other" && s.otherPlace === p ? "border-teal-dark bg-mint text-teal-dark" : "border-[#e3ebe9] text-deep hover:border-teal-dark"
                    }`}
                  >
                    <i className="h-1.5 w-1.5 rounded-full bg-[#00a389]" />
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="mt-6 border-t border-[#e3ebe9] pt-6">
          <h3 className="mb-3 text-[17px] font-bold text-deep">Transfer price estimate</h3>
          <div className="flex flex-wrap gap-2">
            {(["udawalawe", "other"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={s.pickup === m}
                onClick={() => set({ pickup: m })}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  s.pickup === m ? "border-deep bg-deep text-white" : "border-[#dfe7e5] bg-white text-deep hover:border-deep"
                }`}
              >
                {m === "udawalawe" ? "I am staying in Udawalawe (free)" : "Pick me up from another place"}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-[#e3ebe9] bg-[#f8faf9] p-4">
            {s.pickup === "udawalawe" ? (
              <>
                <label htmlFor="sf-hotel" className="text-sm font-bold text-deep">
                  Your hotel in Udawalawe <small className="font-normal text-muted">(optional)</small>
                </label>
                <input
                  id="sf-hotel"
                  value={s.hotel}
                  onChange={(e) => set({ hotel: e.target.value })}
                  placeholder="Your hotel in Udawalawe"
                  className="mt-2 h-12 w-full rounded-xl border border-[#dfe7e5] bg-white px-4 text-[15px] outline-none focus:border-teal-dark"
                />
                <p className="mt-2 text-xs text-muted">Free pick-up and drop-off from your hotel in the Udawalawe area. You can also tell us later.</p>
              </>
            ) : (
              <>
                <label htmlFor="sf-place" className="text-sm font-bold text-deep">
                  Pick-up location
                </label>
                <input
                  id="sf-place"
                  value={s.otherPlace}
                  onChange={(e) => set({ otherPlace: e.target.value })}
                  placeholder="Hotel, town or address in Sri Lanka"
                  className="mt-2 h-12 w-full rounded-xl border border-[#dfe7e5] bg-white px-4 text-[15px] outline-none focus:border-teal-dark"
                />
                <p className="mt-2 text-xs text-muted">
                  We send you the price for a private air-conditioned vehicle sized for your group. The transfer is not charged online: we confirm the final price with you after you book. Highway tolls are extra.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Date and start time

export function SafariDateTime() {
  const { s, set } = useSafari();
  return (
    <div className="grid gap-6 md:grid-cols-[340px_1fr]">
      <Calendar value={s.date} onChange={(date) => set({ date })} />
      <div>
        <h4 className="mb-3 text-[15px] font-bold text-deep">
          Start time {s.hours && <small className="text-[13px] font-medium text-muted">({s.hours}-hour safari)</small>}
        </h4>
        {s.hours ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {START_TIMES[s.hours].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={s.time === t}
                onClick={() => set({ time: t })}
                className={`rounded-xl border p-3 text-left transition ${s.time === t ? "border-2 border-teal-dark bg-mint" : "border-[#e3ebe9] hover:border-teal-dark"}`}
              >
                <b className="block text-base font-bold text-deep">{clock(t)}</b>
                <small className="block text-xs text-muted">Back about {clock(t + s.hours!)}</small>
                <em className="mt-1 block text-xs not-italic text-teal-dark">Elephant Transit Home</em>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-[#f3f6f5] p-4 text-sm leading-relaxed text-muted">Choose your safari length above to see the start times.</p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// "Your booking" card and the mobile bar

function quoteMessage(s: State, productName: string) {
  const t = totals(s);
  const lines = [
    `Hi! I would like a quote for: ${productName}`,
    `Safari: ${safariText(s) ?? "not chosen yet"}`,
    `Date: ${s.date ? niceDate(s.date) : "not chosen yet"}${s.time !== null ? `, start ${clock(s.time)}` : ""}`,
    `Guests: ${guestText(s)}`,
    `Meal: ${s.meal ? "yes" : "no"}`,
    `Entry tickets: ${s.tickets ? "included" : "pay at the gate"}`,
    `Pick-up: ${s.pickup === "udawalawe" ? `Udawalawe${s.hotel ? ` (${s.hotel})` : ""}` : s.otherPlace || "another place"}`,
  ];
  if (s.jeep === "shared" && s.hours) lines.push(`If no one joins: ${s.noJoin === "move" ? "move me to another day" : "cancel with a full refund"}`);
  if (t) lines.push(`Price shown: ${usdText(t.total)}`);
  return lines.join("\n");
}

export function SafariSummary() {
  const usd = useMoney();
  const { s, set, productId, productName, bookUrl } = useSafari();
  const t = totals(s);
  const ready = !!s.hours && !!s.date && s.time !== null;

  const book = () => {
    if (!ready) {
      set({ missing: true });
      scrollToId(s.hours ? "date-time" : "choose-safari");
      return;
    }
    // TODO: when POST /wp-json/ceg/v1/add-booking exists, add the booking to the WooCommerce cart
    // with these choices and go straight to the WordPress checkout. Until then the visitor finishes
    // the booking on the live product page.
    if (t) track("AddToCart", { id: productId, name: productName, price: t.total, value: t.total });
    setTimeout(() => (window.location.href = bookUrl), leaveDelay());
  };

  return (
    <div data-anchor="booking-summary" className="scroll-mt-28 rounded-3xl border border-[#e3ebe9] bg-white p-4 shadow-[0_10px_40px_rgba(18,51,46,0.08)] sm:p-7">
      <div className="rounded-2xl border border-[#e3ebe9] bg-[#f8faf9] px-4 py-3">
        <h4 className="mb-1 text-[15px] font-bold text-deep">Your booking</h4>
        <SummaryRow label="Safari" value={safariText(s) ?? "Not chosen yet"} empty={!s.hours} onChange={() => scrollToId("choose-safari")} />
        <SummaryRow label="Date" value={s.date ? niceDate(s.date) : "Not chosen yet"} empty={!s.date} onChange={() => scrollToId("date-time")} />
        <SummaryRow
          label="Start time"
          value={s.time !== null ? clock(s.time) : "Not chosen yet"}
          sub={s.time !== null && s.hours ? `Back about ${clock(s.time + s.hours)}` : undefined}
          empty={s.time === null}
        />
        <SummaryRow label="Guests" value={guestText(s)} onChange={() => scrollToId("guests")} />
        <SummaryRow label="Meal" value={s.meal ? "Added" : "No meal"} />
        <SummaryRow label="Entry tickets" value={s.tickets ? "Included" : "Pay at the gate"} />
        <SummaryRow
          label="Pick-up"
          value={s.pickup === "udawalawe" ? (s.hotel ? "Free hotel pick-up" : "Free pick-up in Udawalawe") : `Transfer from ${s.otherPlace || "another place"}`}
          sub={s.pickup === "udawalawe" ? s.hotel || undefined : "Price confirmed after booking"}
        />
        {t && (
          <>
            <div className="mt-1 flex items-center justify-between border-t border-[#dfe7e5] pt-3 text-base">
              <span className="font-semibold text-deep">Total</span>
              <b className="text-xl font-extrabold text-deep">{usd(t.total)}</b>
            </div>
            <ChargedInUsd usd={t.total} />
            {s.deposit && (
              <>
                <SummaryRow label="Pay now" value={usd(t.now)} sub="50% deposit" />
                <SummaryRow label="Pay later" value={usd(t.later)} sub="On the day of the safari" />
              </>
            )}
          </>
        )}
        {s.missing && !ready && (
          <p className="mt-2 rounded-lg bg-[#fdecee] px-3 py-2 text-[13px] text-[#b4232f]">
            Please choose {s.hours ? "a date and start time" : "your safari"} above before you book.
          </p>
        )}
      </div>

      <div className="mt-8">
        <PayChoice deposit={s.deposit} onChange={(deposit) => set({ deposit })} percent={50} />
      </div>
      <button type="button" onClick={book} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-deep text-[16.5px] font-bold text-white shadow-lg transition hover:bg-[#0b2420]">
        Book now
        {t && <em className="text-[15px] font-semibold not-italic opacity-80">{usd(t.now)}</em>}
      </button>
      <QuoteButton href={whatsappHref(quoteMessage(s, productName))} />
    </div>
  );
}

export function SafariStickyBar({ fromPrice }: { fromPrice: number }) {
  const usd = useMoney();
  const { s } = useSafari();
  const t = totals(s);
  const ready = !!s.hours && !!s.date && s.time !== null;
  return (
    <StickyBar
      top={safariText(s) ?? "Udawalawe safari"}
      main={t ? usd(t.total) : `From ${usd(fromPrice)}`}
      sub={s.date ? `${niceDate(s.date)}${s.time !== null ? `, ${clock(s.time)}` : ""}` : "Choose a date"}
      button={ready ? "Continue to booking" : "Check availability"}
      onClick={() => scrollToId(ready ? "booking-summary" : s.hours ? "date-time" : "choose-safari")}
    />
  );
}
