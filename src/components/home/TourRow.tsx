"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

export type RowTab = { label: string; title: string; subtitle: string; seeAllHref: string; cards: ReactNode[] };

// A row of tour cards that scrolls sideways, with Previous/Next arrows and optional filter tabs.
export default function TourRow({ tabs, id }: { tabs: RowTab[]; id: string }) {
  const [active, setActive] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });
  const track = useRef<HTMLDivElement>(null);
  const tab = tabs[active];

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 24, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 24 });
  };
  // Work out whether the arrows are needed after the row (or the chosen tab) renders.
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [active]);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const choose = (i: number) => {
    setActive(i);
    if (track.current) track.current.scrollLeft = 0;
  };

  return (
    <section aria-labelledby={`${id}-title`} className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={`${id}-title`} className="text-2xl font-bold text-deep sm:text-[28px]">
            {tab.title}
          </h2>
          <p className="mt-1 text-[15px] text-muted">{tab.subtitle}</p>
        </div>
        {tab.cards.length > 2 && (
          <a href={tab.seeAllHref} className="shrink-0 text-[15px] font-semibold text-teal-dark underline underline-offset-4">
            See all
          </a>
        )}
      </div>

      {tabs.length > 1 && (
        <div role="tablist" className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => choose(i)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[15px] font-medium transition ${
                i === active ? "border-deep bg-deep text-white" : "border-black/15 bg-white text-deep hover:border-deep"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="relative mt-5">
        <div
          ref={track}
          onScroll={update}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 pb-2"
        >
          {tab.cards.map((card, i) => (
            <div key={i} className="w-[76%] shrink-0 snap-start sm:w-[45%] md:w-[31%] lg:w-[calc(25%-12px)]">
              {card}
            </div>
          ))}
        </div>
        {!edge.start && (
          <button type="button" aria-label="Previous" onClick={() => move(-1)} className="absolute -left-5 top-[110px] hidden h-11 w-11 place-items-center rounded-full bg-white text-deep shadow-md hover:bg-mint md:grid">
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
        )}
        {!edge.end && (
          <button type="button" aria-label="Next" onClick={() => move(1)} className="absolute -right-5 top-[110px] hidden h-11 w-11 place-items-center rounded-full bg-white text-deep shadow-md hover:bg-mint md:grid">
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </section>
  );
}
