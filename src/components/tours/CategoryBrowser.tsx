"use client";

import { useRef, useState } from "react";
import type { ListTour } from "@/lib/tours";
import { TourGridCard } from "./cards";
import { Pagination, sortTours } from "./ToursBrowser";

// Category page list (/product-category/…/): WooCommerce-style sort menu and a grid of cards.
const PER_PAGE = 8;

type Sort = "popularity" | "rating" | "date" | "price" | "price-desc";
const SORTS: [Sort, string][] = [
  ["popularity", "Sort by popularity"],
  ["rating", "Sort by average rating"],
  ["date", "Sort by latest"],
  ["price", "Sort by price: low to high"],
  ["price-desc", "Sort by price: high to low"],
];

function sorted(tours: ListTour[], sort: Sort) {
  if (sort === "price") return sortTours(tours, "price_asc");
  if (sort === "price-desc") return sortTours(tours, "price_desc");
  if (sort === "date") return sortTours(tours, "date");
  // We have no sales numbers, so popularity uses reviews like rating does.
  return sortTours(tours, "rating_desc");
}

export default function CategoryBrowser({ tours, description }: { tours: ListTour[]; description: string }) {
  const [sort, setSort] = useState<Sort>("price");
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const list = sorted(tours, sort);
  const pages = Math.ceil(list.length / PER_PAGE);
  const from = (page - 1) * PER_PAGE;
  const shown = list.slice(from, from + PER_PAGE);

  if (!list.length)
    return (
      <div className="mx-auto max-w-[1280px] px-4 pb-20 pt-12 sm:px-6 lg:px-[50px] lg:pt-[110px]">
        <p role="status" className="rounded border-t-[3px] border-teal bg-[#f6f5f8] px-6 py-4 text-base text-[#444]">
          No products were found matching your selection.
        </p>
      </div>
    );

  return (
    <div ref={top} className="mx-auto max-w-[1280px] scroll-mt-24 px-4 pb-20 pt-12 sm:px-6 lg:px-[50px] lg:pt-[110px]">
      {description && <p className="text-base text-[#444]">{description}</p>}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[17px] text-[#444]" role="status">
          {list.length === 1
            ? "Showing the single result"
            : list.length <= PER_PAGE
              ? `Showing all ${list.length} results`
              : `Showing ${from + 1}–${from + shown.length} of ${list.length} results`}
        </p>
        <select
          aria-label="Shop order"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as Sort);
            setPage(1);
          }}
          className="h-[50px] rounded border border-[#e6e6e6] bg-white px-4 text-base text-[#444] outline-none"
        >
          {SORTS.map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((t, i) => (
          <TourGridCard key={t.id} tour={t} duration={t.duration ? t.meta[0] : undefined} sizes="(min-width: 1024px) 290px, (min-width: 640px) 45vw, 100vw" priority={i < 4} />
        ))}
      </div>
      <Pagination
        page={page}
        pages={pages}
        onPage={(p) => {
          setPage(p);
          top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </div>
  );
}
