"use client";

import { useState } from "react";
import { CalendarIcon } from "@/components/icons";
import type { BookingOptions, GuestPrices } from "@/lib/product";
import { whatsappHref } from "@/lib/site";
import { leaveDelay, track } from "@/lib/tracking";
import { ChargedInUsd, useMoney } from "@/components/currency/CurrencyProvider";
import { formatExactPrice } from "@/lib/format";
import { Calendar, PayChoice, QuoteButton, Stepper, StickyBar, SummaryRow, niceDate, scrollToId } from "./ui";

// Booking box for every tour except the Udawalawe safari: date, guests and the tour's
// options (hotels, guide, tickets…), with the price worked out the same way as ova-brw:
// the per-person price comes from the "Global Discount" row for the group size.

/** WhatsApp quotes stay in US dollars, the currency the booking is charged in. */
const usdText = (n: number) => formatExactPrice(n);

function personPrices(options: BookingOptions, people: number): GuestPrices {
  const row = options.discounts.find((d) => people >= d.min && people <= d.max);
  const base = options.guestPrices;
  if (!row) return base;
  return { adult: row.adult || base.adult, child: row.child || base.child, baby: row.baby || base.baby };
}

export default function TourBooking({
  options,
  productId,
  productName,
  bookUrl,
  isMultiDay,
}: {
  options: BookingOptions;
  productId: number;
  productName: string;
  bookUrl: string;
  isMultiDay: boolean;
}) {
  const usd = useMoney();
  const [date, setDate] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [babies, setBabies] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [deposit, setDeposit] = useState(false);
  const [missing, setMissing] = useState(false);

  const max = options.maxGuests;
  const totalCap = max.total ?? max.adults + max.children + max.babies;
  const people = adults + children + babies;
  const room = totalCap - people;
  const prices = personPrices(options, adults + children);

  const chosen = options.services
    .map((g) => ({ group: g, option: g.options.find((o) => o.id === picked[g.label]) }))
    .filter((x) => x.option);
  const serviceTotal = chosen.reduce(
    (sum, { option }) => sum + option!.prices.adult * adults + option!.prices.child * children + option!.prices.baby * babies,
    0,
  );
  const total = Math.round((prices.adult * adults + prices.child * children + prices.baby * babies + serviceTotal) * 100) / 100;
  const percent = options.depositPercent ?? 50;
  const payNow = deposit ? Math.round(total * percent) / 100 : total;
  const unpicked = options.services.filter((g) => !picked[g.label]);
  const ready = !!date && unpicked.length === 0;

  const guestText = [`${adults} adult${adults === 1 ? "" : "s"}`, children ? `${children} child${children === 1 ? "" : "ren"}` : "", babies ? `${babies} ${babies === 1 ? "baby" : "babies"}` : ""]
    .filter(Boolean)
    .join(", ");

  const message = [
    `Hi! I would like a quote for: ${productName}`,
    `${isMultiDay ? "Start date" : "Date"}: ${date ? niceDate(date) : "not chosen yet"}`,
    `Guests: ${guestText}`,
    ...chosen.map(({ group, option }) => `${group.label}: ${option!.label}`),
    `Price shown: ${usdText(total)}`,
  ].join("\n");

  const book = () => {
    if (!ready) {
      setMissing(true);
      if (!date) setCalendarOpen(true);
      scrollToId("booking-summary");
      return;
    }
    // TODO: use POST /wp-json/ceg/v1/add-booking when it exists. Until then the visitor
    // finishes the booking on the live product page.
    track("AddToCart", { id: productId, name: productName, price: total, value: total });
    setTimeout(() => (window.location.href = bookUrl), leaveDelay());
  };

  return (
    <>
      <div data-anchor="booking-summary" className="scroll-mt-28 rounded-3xl border border-[#e3ebe9] bg-white p-4 shadow-[0_10px_40px_rgba(18,51,46,0.08)] sm:p-7">
        <div className="rounded-2xl border border-[#e3ebe9] bg-[#f8faf9] px-4 py-3">
          <h4 className="mb-1 text-[15px] font-bold text-deep">Your booking</h4>
          <SummaryRow
            label={isMultiDay ? "Start date" : "Date"}
            value={date ? niceDate(date) : "Not chosen yet"}
            empty={!date}
            onChange={() => setCalendarOpen((o) => !o)}
          />
          <SummaryRow label="Guests" value={guestText} />
          {chosen.map(({ group, option }) => (
            <SummaryRow key={group.label} label={group.label.replace(/\s*\(.*\)$/, "")} value={option!.label} />
          ))}
          <div className="mt-1 flex items-center justify-between border-t border-[#dfe7e5] pt-3">
            <span className="font-semibold text-deep">Total</span>
            <b className="text-xl font-extrabold text-deep">{usd(total)}</b>
          </div>
          <ChargedInUsd usd={total} />
          {deposit && (
            <>
              <SummaryRow label="Pay now" value={usd(payNow)} sub={`${percent}% deposit`} />
              <SummaryRow label="Pay later" value={usd(total - payNow)} sub="On the day of the tour" />
            </>
          )}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => setCalendarOpen((o) => !o)}
            aria-expanded={calendarOpen}
            className={`flex h-12 w-full items-center gap-3 rounded-xl border px-4 text-left text-[15px] ${
              missing && !date ? "border-[#e0505d]" : "border-[#dfe7e5]"
            }`}
          >
            <CalendarIcon className="h-5 w-5 text-teal-dark" />
            <span className={date ? "font-semibold text-deep" : "text-muted"}>{date ? niceDate(date) : isMultiDay ? "Choose your start date" : "Choose a date"}</span>
          </button>
          {calendarOpen && (
            <div className="mt-2">
              <Calendar
                value={date}
                onChange={(d) => {
                  setDate(d);
                  setCalendarOpen(false);
                }}
              />
            </div>
          )}
        </div>

        <div className="mt-4 divide-y divide-[#eef2f1] rounded-xl border border-[#e3ebe9] px-4">
          <Stepper label="Adults" hint={usd(prices.adult)} value={adults} min={1} max={Math.min(max.adults, adults + room)} onChange={setAdults} />
          <Stepper label="Children" hint={usd(prices.child)} value={children} min={0} max={Math.min(max.children, children + room)} onChange={setChildren} />
          <Stepper label="Babies" hint={usd(prices.baby)} value={babies} min={0} max={Math.min(max.babies, babies + room)} onChange={setBabies} />
        </div>

        {options.services.map((g) => {
          const empty = missing && !picked[g.label];
          return (
            <label key={g.label} className="mt-4 block">
              <span className="mb-1.5 block text-sm font-bold text-deep">{g.label}</span>
              <select
                value={picked[g.label] ?? ""}
                onChange={(e) => setPicked((p) => ({ ...p, [g.label]: e.target.value }))}
                className={`h-12 w-full rounded-xl border bg-white px-3 text-[14.5px] text-deep outline-none focus:border-teal-dark ${
                  empty ? "border-[#e0505d]" : "border-[#dfe7e5]"
                }`}
              >
                <option value="">Select {g.label}</option>
                {g.options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                    {o.prices.adult ? ` (+${usd(o.prices.adult)} per adult)` : ""}
                  </option>
                ))}
              </select>
            </label>
          );
        })}

        {missing && !ready && (
          <p className="mt-3 rounded-lg bg-[#fdecee] px-3 py-2 text-[13px] text-[#b4232f]">
            Please choose {!date ? "a date" : `your ${unpicked.map((g) => g.label.toLowerCase()).join(", ")}`} before you book.
          </p>
        )}

        <div className="mt-7">
          <PayChoice deposit={deposit} onChange={setDeposit} percent={percent} />
        </div>
        <button type="button" onClick={book} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-deep text-[16.5px] font-bold text-white shadow-lg transition hover:bg-[#0b2420]">
          Book now
          <em className="text-[15px] font-semibold not-italic opacity-80">{usd(payNow)}</em>
        </button>
        <QuoteButton href={whatsappHref(message)} />
      </div>

      <StickyBar
        top={guestText}
        main={usd(total)}
        sub={date ? niceDate(date) : "Choose a date"}
        button={ready ? "Continue to booking" : "Check availability"}
        onClick={() => {
          if (!date) setCalendarOpen(true);
          scrollToId("booking-summary");
        }}
      />
    </>
  );
}
