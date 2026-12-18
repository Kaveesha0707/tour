"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, PinIcon } from "@/components/icons";
import type { Place } from "@/lib/home-data";

type Item = Place & { href: string };

// Short name from the page path, e.g. "/tour_destination/nuwara-eliya/" → "Nuwara Eliya"
const placeName = (path: string) =>
  (path.split("/").filter(Boolean).pop() ?? "").split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

// "Best Places in Sri Lanka": a centred card with its neighbours on each side, like the live carousel.
export default function BestPlaces({ places, allHref }: { places: Item[]; allHref: string }) {
  const [i, setI] = useState(1);
  const n = places.length;
  const at = (k: number) => places[(k + n) % n];
  const step = (d: number) => setI((v) => (v + d + n) % n);

  const side = (p: Item, dir: -1 | 1) => (
    <button
      type="button"
      onClick={() => step(dir)}
      aria-label={`Show ${p.name}`}
      className="relative hidden h-[400px] w-[30%] shrink-0 overflow-hidden rounded-[28px] text-left md:block"
    >
      <Image src={p.image} alt="" fill sizes="30vw" className="object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      <span className="absolute bottom-6 left-6 right-6 text-white">
        <b className="block text-lg">{p.name}</b>
        <span className="mt-1 flex items-center gap-1 text-xs text-white/85">
          <PinIcon className="h-3.5 w-3.5" /> {p.location}
        </span>
      </span>
    </button>
  );

  const cur = at(i);
  return (
    <section aria-roledescription="carousel" aria-label="Best places in Sri Lanka" className="bg-gradient-to-b from-[#e9e6de] via-[#d6d6cd] to-[#eeedea] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 text-center sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal">Top Destinations</p>
        <h2 className="mt-3 text-3xl font-bold text-ink sm:text-[42px]">
          Best Places in{" "}
          <span className="relative text-teal">
            Sri Lanka
            <span className="absolute -bottom-2 left-0 h-1 w-full rounded-full bg-coral" />
          </span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base text-muted sm:text-lg">
          From ancient rock fortresses to misty tea hills and golden beaches – the places travellers love most.
        </p>
      </div>

      <div className="mx-auto mt-10 flex max-w-[1200px] items-center justify-center gap-4 px-4 sm:px-10">
        {side(at(i - 1), -1)}
        <a key={cur.name} href={cur.href} className="relative h-[460px] w-full max-w-[460px] shrink-0 overflow-hidden rounded-[28px] shadow-2xl md:h-[520px] md:w-[40%]">
          <Image src={cur.image} alt={cur.name} fill sizes="(min-width: 768px) 460px, 92vw" className="object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <span className="absolute bottom-7 left-7 right-7 text-left text-white">
            <span className="inline-block rounded-full border border-white/40 bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">{cur.tag}</span>
            <b className="mt-3 block text-3xl">{cur.name}</b>
            <span className="mt-1 flex items-center gap-1 text-sm text-white/85">
              <PinIcon className="h-4 w-4" /> {cur.location}
            </span>
            <span className="mt-3 block text-[15px] leading-relaxed text-white/90">{cur.description}</span>
            <span className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink">Explore {placeName(cur.path)} →</span>
          </span>
        </a>
        {side(at(i + 1), 1)}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 px-4">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous place" onClick={() => step(-1)} className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow hover:text-coral">
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <div className="flex gap-1.5">
            {places.map((p, k) => (
              <button
                key={p.name}
                type="button"
                aria-label={`Show ${p.name}`}
                aria-current={k === i}
                onClick={() => setI(k)}
                className={`h-2.5 rounded-full transition-all ${k === i ? "w-7 bg-teal" : "w-2.5 bg-teal/25"}`}
              />
            ))}
          </div>
          <button type="button" aria-label="Next place" onClick={() => step(1)} className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow hover:text-coral">
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
        <a href={allHref} className="text-base font-semibold text-ink hover:text-coral">
          View All Destinations <span className="text-coral">→</span>
        </a>
      </div>
    </section>
  );
}
