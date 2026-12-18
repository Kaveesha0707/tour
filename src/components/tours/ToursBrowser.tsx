"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CalendarIcon, ChevronDownIcon, PinIcon, SearchIcon, StarIcon, UserIcon } from "@/components/icons";
import { Stepper } from "@/components/product/booking/ui";
import type { ListTour, TourCategorySlug } from "@/lib/tours";
import { TourGridCard, TourListCard } from "./cards";

// The /tours/ page: search box, advanced filters, sorting, list/grid view and pages of 8,
// working like the live ova-brw "search ajax" widget but in the browser (all tours are small data).
// It reads the same URL parameters as the live site, so the home page search lands here.

const PER_PAGE = 8;

export type SortKey = "date" | "rating_desc" | "price_asc" | "price_desc";
const SORTS: [SortKey, string, string][] = [
  ["date", "Latest", "Sort by latest"],
  ["rating_desc", "Rating", "Sort by rating"],
  ["price_asc", "Price: low to high", "Sort by price: low to high"],
  ["price_desc", "Price: high to low", "Sort by price: high to low"],
];

const DURATIONS: { label: string; unit: "hour" | "day"; from: number; to: number | null }[] = [
  { label: "0-3 hours", unit: "hour", from: 0, to: 3 },
  { label: "3-5 hours", unit: "hour", from: 3, to: 5 },
  { label: "5-7 hours", unit: "hour", from: 5, to: 7 },
  { label: "+7 hours", unit: "hour", from: 7, to: null },
  { label: "1-3 days", unit: "day", from: 1, to: 3 },
  { label: "+3 days", unit: "day", from: 3, to: null },
];

const CATEGORIES: [TourCategorySlug, string][] = [
  ["multi-day-tours", "Multi Day Tours"],
  ["day-tours-activities", "Day Tours & Activities"],
];

type Filters = {
  destination: string;
  date: string;
  adults: number;
  children: number;
  babies: number;
  priceFrom: number;
  priceTo: number;
  ratings: number[];
  categories: TourCategorySlug[];
  duration: number | null;
};

/** dd-mm-yyyy (live URL format) ↔ yyyy-mm-dd (date input) */
const fromOva = (s: string | null) => (s && /^\d{2}-\d{2}-\d{4}$/.test(s) ? s.split("-").reverse().join("-") : "");
const toOva = (s: string) => s.split("-").reverse().join("-");
const num = (s: string | null) => Math.max(0, Number(s) || 0);

export function sortTours<T extends ListTour>(tours: T[], sort: SortKey, reverse = false): T[] {
  const out = [...tours].sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price || a.order - b.order;
    if (sort === "price_desc") return b.price - a.price || a.order - b.order;
    if (sort === "rating_desc") return b.rating - a.rating || b.reviewCount - a.reviewCount || a.order - b.order;
    return a.order - b.order;
  });
  return reverse ? out.reverse() : out;
}

function matches(t: ListTour, f: Filters): boolean {
  if (f.destination !== "all" && !t.destinations.includes(Number(f.destination))) return false;
  const people = f.adults + f.children;
  if (t.maxGuests && people > t.maxGuests) return false;
  if (t.price < f.priceFrom || t.price > f.priceTo) return false;
  if (f.ratings.length && !f.ratings.includes(Math.round(t.rating))) return false;
  if (f.categories.length && !f.categories.includes(t.category)) return false;
  if (f.duration !== null) {
    const d = DURATIONS[f.duration];
    if (!t.duration || t.duration.unit !== d.unit) return false;
    if (!t.duration.values.some((v) => v >= d.from && (d.to === null || v <= d.to))) return false;
  }
  return true;
}

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  const btn = "flex h-10 min-w-[54px] items-center justify-center rounded px-3 text-[15px] transition";
  return (
    <nav aria-label="Pages" className="mt-10 flex justify-center gap-2.5">
      {page > 1 && (
        <button type="button" onClick={() => onPage(page - 1)} className={`${btn} bg-[#f2f2f2] text-[#222] hover:bg-[#e6e6e6]`}>
          ‹ Prev
        </button>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          onClick={() => onPage(p)}
          className={`${btn} ${p === page ? "bg-coral text-white" : "bg-[#f2f2f2] text-[#222] hover:bg-[#e6e6e6]"}`}
        >
          {p}
        </button>
      ))}
      {page < pages && (
        <button type="button" onClick={() => onPage(page + 1)} className={`${btn} bg-[#f2f2f2] text-[#222] hover:bg-[#e6e6e6]`}>
          Next ›
        </button>
      )}
    </nav>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="flex">
      {Array.from({ length: n }, (_, i) => (
        <StarIcon key={i} className="h-4 w-4 text-[#fcb813]" />
      ))}
    </span>
  );
}

type Props = { tours: ListTour[]; destinations: { id: number; name: string }[] };

/** Reads the URL (?ovabrw_destination=…) and shows the browser. */
export default function ToursBrowser(props: Props) {
  const params = useSearchParams();
  // Remount when the URL changes so the form starts from the new search.
  return <ToursBrowserView key={params.toString()} {...props} params={params} />;
}

/** Same page before the URL is known (static HTML): all tours, no filters. */
export function ToursBrowserFallback(props: Props) {
  return <ToursBrowserView {...props} params={null} />;
}

function ToursBrowserView({ tours, destinations, params }: Props & { params: URLSearchParams | null }) {
  const router = useRouter();
  const top = useRef<HTMLDivElement>(null);
  const minPrice = Math.floor(Math.min(...tours.map((t) => t.price)));
  const maxPrice = Math.ceil(Math.max(...tours.map((t) => t.price)));

  const initial: Filters = {
    destination: params?.get("ovabrw_destination") || "all",
    date: fromOva(params?.get("ovabrw_pickup_date") ?? null),
    adults: num(params?.get("ovabrw_adults") ?? null),
    children: num(params?.get("ovabrw_childrens") ?? null),
    babies: num(params?.get("ovabrw_babies") ?? null),
    priceFrom: minPrice,
    priceTo: maxPrice,
    ratings: [],
    categories: [],
    duration: null,
  };
  const [form, setForm] = useState<Filters>(initial);
  const [applied, setApplied] = useState<Filters>(initial);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [sort, setSort] = useState<SortKey>("date");
  const [reverse, setReverse] = useState(false);
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [page, setPage] = useState(1);

  const results = useMemo(() => sortTours(tours.filter((t) => matches(t, applied)), sort, reverse), [tours, applied, sort, reverse]);
  const pages = Math.ceil(results.length / PER_PAGE);
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Advanced filters work straight away, like the live widget.
  const setAdvanced = (patch: Partial<Filters>) => {
    setForm((f) => ({ ...f, ...patch }));
    setApplied((a) => ({ ...a, ...patch }));
    setPage(1);
  };

  const search = (e: FormEvent) => {
    e.preventDefault();
    setGuestsOpen(false);
    const q = new URLSearchParams();
    if (form.destination !== "all") q.set("ovabrw_destination", form.destination);
    if (form.date) q.set("ovabrw_pickup_date", toOva(form.date));
    if (form.adults) q.set("ovabrw_adults", String(form.adults));
    if (form.children) q.set("ovabrw_childrens", String(form.children));
    if (form.babies) q.set("ovabrw_babies", String(form.babies));
    const qs = q.toString();
    if (qs === (params?.toString() ?? "")) {
      setApplied(form);
      setPage(1);
    } else {
      router.replace(qs ? `?${qs}` : "?", { scroll: false });
    }
  };

  const clear = () => {
    const empty: Filters = { ...initial, destination: "all", date: "", adults: 0, children: 0, babies: 0 };
    setForm(empty);
    setApplied(empty);
    setPage(1);
    if (params?.toString()) router.replace("?", { scroll: false });
  };

  const goPage = (p: number) => {
    setPage(p);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const people = form.adults + form.children + form.babies;
  const label = "flex items-center gap-2 text-[15px] font-semibold text-deep";

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-6 lg:px-10">
      {/* Search box, half over the banner */}
      <form onSubmit={search} className="relative z-10 -mt-16 grid gap-4 rounded-xl bg-white p-5 shadow-[0_10px_40px_rgba(0,0,0,0.1)] sm:-mt-[60px] md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center md:gap-6 md:px-7 md:py-6">
        <label className="block min-w-0">
          <span className={label}>
            <PinIcon className="h-5 w-5 text-coral" />
            Destinations
          </span>
          <select
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="mt-1.5 w-full appearance-none truncate bg-transparent text-[15.5px] text-[#666] outline-none"
          >
            <option value="all">Where are you going, or where are you now?</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>
            <CalendarIcon className="h-5 w-5 text-coral" />
            Dates
          </span>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            onClick={(e) => {
              const n = new Date();
              e.currentTarget.min = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
            }}
            className="mt-1.5 w-full bg-transparent text-[15.5px] text-[#666] outline-none"
          />
        </label>
        <div className="relative">
          <span className={label}>
            <UserIcon className="h-5 w-5 text-coral" />
            Guests
          </span>
          <button type="button" onClick={() => setGuestsOpen((o) => !o)} aria-expanded={guestsOpen} className="mt-1.5 text-[15.5px] text-[#666]">
            {people} Persons
          </button>
          {guestsOpen && (
            <div className="absolute left-0 top-full z-20 mt-3 w-[290px] divide-y divide-[#eee] rounded-xl border border-[#eee] bg-white px-4 shadow-xl">
              <Stepper label="Adults" value={form.adults} min={0} max={50} onChange={(v) => setForm({ ...form, adults: v })} />
              <Stepper label="Childrens" value={form.children} min={0} max={50} onChange={(v) => setForm({ ...form, children: v })} />
              <Stepper label="Babies" value={form.babies} min={0} max={20} onChange={(v) => setForm({ ...form, babies: v })} />
            </div>
          )}
        </div>
        <button type="submit" aria-label="Search tours" className="flex h-[60px] items-center justify-center gap-2 rounded bg-coral text-white transition hover:bg-[#e63e4e] md:w-[88px]">
          <SearchIcon className="h-6 w-6" />
          <span className="md:hidden">Search</span>
        </button>
      </form>

      {/* Advanced search */}
      <div className="mt-8 flex justify-end">
        <button type="button" onClick={() => setAdvancedOpen((o) => !o)} aria-expanded={advancedOpen} className="flex items-center gap-2 border-b border-[#ddd] pb-1 text-base font-semibold text-deep">
          <SearchIcon className="h-5 w-5 text-coral" />
          Advanced Search
          <ChevronDownIcon className={`h-4 w-4 transition ${advancedOpen ? "rotate-180" : ""}`} />
        </button>
      </div>
      {advancedOpen && (
        <div className="mt-5 grid gap-8 rounded-xl border border-[#eee] p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-3 text-base font-semibold text-black">Filter Price</h3>
            <div className="flex items-center gap-2 text-sm">
              <span>$</span>
              <input
                type="number"
                aria-label="Lowest price"
                value={form.priceFrom}
                min={minPrice}
                max={form.priceTo}
                onChange={(e) => setAdvanced({ priceFrom: Number(e.target.value) || 0 })}
                className="h-10 w-full rounded border border-[#ddd] px-2"
              />
              <span>–</span>
              <span>$</span>
              <input
                type="number"
                aria-label="Highest price"
                value={form.priceTo}
                min={form.priceFrom}
                max={maxPrice}
                onChange={(e) => setAdvanced({ priceTo: Number(e.target.value) || 0 })}
                className="h-10 w-full rounded border border-[#ddd] px-2"
              />
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-base font-semibold text-black">Review Score</h3>
            {[5, 4, 3, 2, 1].map((n) => (
              <label key={n} className="flex cursor-pointer items-center gap-2 py-1">
                <input
                  type="checkbox"
                  checked={form.ratings.includes(n)}
                  onChange={(e) => setAdvanced({ ratings: e.target.checked ? [...form.ratings, n] : form.ratings.filter((r) => r !== n) })}
                  className="h-4 w-4 accent-coral"
                />
                <Stars n={n} />
              </label>
            ))}
          </div>
          <div>
            <h3 className="mb-3 text-base font-semibold text-black">Categories</h3>
            {CATEGORIES.map(([slug, name]) => (
              <label key={slug} className="flex cursor-pointer items-center gap-2 py-1 text-[15px] text-[#444]">
                <input
                  type="checkbox"
                  checked={form.categories.includes(slug)}
                  onChange={(e) => setAdvanced({ categories: e.target.checked ? [...form.categories, slug] : form.categories.filter((c) => c !== slug) })}
                  className="h-4 w-4 accent-coral"
                />
                {name}
              </label>
            ))}
          </div>
          <div>
            <h3 className="mb-3 text-base font-semibold text-black">Duration</h3>
            {DURATIONS.map((d, i) => (
              <label key={d.label} className="flex cursor-pointer items-center gap-2 py-1 text-[15px] text-[#444]">
                <input
                  type="radio"
                  name="duration"
                  checked={form.duration === i}
                  onChange={() => setAdvanced({ duration: i })}
                  onClick={() => form.duration === i && setAdvanced({ duration: null })}
                  className="h-4 w-4 accent-coral"
                />
                {d.label}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Result bar */}
      <div ref={top} className="mt-10 flex scroll-mt-24 flex-wrap items-end justify-between gap-4 border-b border-[#e6e6e6] pb-4">
        <h2 className="flex items-baseline gap-2 text-[26px] font-bold text-black sm:text-[32px]">
          {results.length} Tours found
          <button type="button" onClick={clear} className="text-sm font-semibold text-[#00a0e3] hover:underline">
            Clear Filter
          </button>
        </h2>
        <div className="flex items-center gap-3">
          <select
            aria-label="Sort tours"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey);
              setPage(1);
            }}
            className="bg-transparent text-base font-semibold text-[#444] outline-none"
          >
            {SORTS.map(([key, , text]) => (
              <option key={key} value={key}>
                {text}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => setReverse((r) => !r)} aria-label="Reverse the order" aria-pressed={reverse} className="flex flex-col text-[#444]">
            <ChevronDownIcon className="h-3 w-3 rotate-180" />
            <ChevronDownIcon className="h-3 w-3" />
          </button>
          <div className="ml-2 flex gap-2">
            {(["list", "grid"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-label={l === "list" ? "Show as list" : "Show as grid"}
                aria-pressed={layout === l}
                onClick={() => setLayout(l)}
                className={layout === l ? "text-teal" : "text-[#555]"}
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="2.5" y="3.5" width="19" height="17" rx="1" />
                  {l === "list" ? (
                    <path d="M2.5 9h19M2.5 14.5h19M8 3.5v17" />
                  ) : (
                    <path d="M2.5 9.2h19M2.5 14.8h19M8.8 3.5v17M15.2 3.5v17" />
                  )}
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 text-center text-base text-[#555]">No tours match your search. Try other dates, destinations or filters.</p>
      ) : layout === "list" ? (
        <div className="mt-8 space-y-6">
          {shown.map((t, i) => (
            <TourListCard key={t.id} tour={t} duration={t.duration ? t.meta[0] : undefined} maxGuests={t.maxGuests} priority={i < 2} />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((t, i) => (
            <TourGridCard key={t.id} tour={t} duration={t.duration ? t.meta[0] : undefined} sizes="(min-width: 1024px) 290px, (min-width: 640px) 45vw, 100vw" priority={i < 4} />
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} onPage={goPage} />
    </div>
  );
}
