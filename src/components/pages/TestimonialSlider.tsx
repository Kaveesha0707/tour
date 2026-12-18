"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useState } from "react";
import type { Testimonial } from "@/lib/home-data";

/**
 * Review cards, 2 at a time on desktop and 1 on phones, with pill dots and auto-play
 * (the "What our happy clients say" slider on the live About page).
 */
export default function TestimonialSlider({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const t = setInterval(() => setI((k) => (k + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [paused, items.length]);

  // --per = cards visible (1 on phones, 2 from lg). The track never scrolls past the last card.
  const vars = { "--i": i, "--n": items.length } as CSSProperties;
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="overflow-hidden py-5 [--gap:30px] [--per:1] lg:[--per:2]" style={vars}>
        <ul
          className="flex gap-[var(--gap)] transition-transform duration-700 ease-out"
          style={{
            transform:
              "translateX(calc(-1 * min(var(--i), var(--n) - var(--per)) * ((100% - (var(--per) - 1) * var(--gap)) / var(--per) + var(--gap))))",
          }}
        >
          {items.map((t) => (
            <li
              key={t.name}
              className="flex min-h-[340px] w-full shrink-0 flex-col justify-between rounded-[10px] bg-white p-10 shadow-[0_10px_40px_rgba(60,120,255,0.07)] lg:w-[calc((100%-30px)/2)]"
            >
              <blockquote className="text-base leading-[26px] text-[#444]">&quot;{t.quote}&quot;</blockquote>
              <div className="mt-10 flex items-center gap-5">
                <Image src={t.avatar} alt="" width={60} height={60} className="h-[60px] w-[60px] rounded-full object-cover" />
                <p>
                  <b className="block text-lg font-semibold text-coral">{t.name}</b>
                  <span className="text-sm text-[#444]">{t.country}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-[30px] flex items-center justify-center gap-[15px]">
        {items.map((t, k) => (
          <button
            key={t.name}
            type="button"
            aria-label={`Show review from ${t.name}`}
            aria-current={k === i}
            onClick={() => setI(k)}
            className={`h-2 rounded-full transition-all ${k === i ? "w-[45px] bg-coral" : "w-[17px] bg-coral/60 hover:bg-coral"}`}
          />
        ))}
      </div>
    </div>
  );
}
