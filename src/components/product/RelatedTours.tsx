"use client";

import { useRef } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { TourGridCard } from "@/components/tours/cards";
import type { Tour } from "@/lib/woocommerce";

// "You May Like" row at the bottom of the tour page (also "Explore" on destination pages), like the live slider (4 / 3 / 2 / 1 cards).
export default function RelatedTours({ tours, title = "You May Like" }: { tours: Tour[]; title?: string }) {
  const row = useRef<HTMLDivElement>(null);
  if (!tours.length) return null;
  const move = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <div className="mb-8 flex items-end justify-between">
        <h2 className="text-[32px] font-bold text-black sm:text-[44px]">{title}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="Previous tours" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3ebe9] text-deep hover:bg-mint">
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="Next tours" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3ebe9] text-deep hover:bg-mint">
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div ref={row} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 sm:mx-0 sm:px-0">
        {tours.map((t) => (
          <div key={t.id} className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] xl:w-[calc(25%-18px)]">
            <TourGridCard tour={t} duration={t.meta[0]} sizes="(min-width: 1280px) 290px, (min-width: 640px) 45vw, 85vw" />
          </div>
        ))}
      </div>
    </section>
  );
}
