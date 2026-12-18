"use client";

import Image from "next/image";
import { useState } from "react";
import type { Testimonial } from "@/lib/home-data";

// Floating avatar positions around the card (desktop only), like the live section.
const SPOTS = ["left-[10%] top-[18%]", "right-[8%] top-[16%]", "left-[17%] bottom-[14%]", "right-[16%] bottom-[12%]"];

export default function Testimonials({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const t = items[i];
  return (
    <section className="relative overflow-hidden bg-mint px-4 py-20 sm:py-24">
      {items.map((x, k) => (
        <Image key={x.name} src={x.avatar} alt="" width={72} height={72} className={`absolute hidden rounded-full border-4 border-white shadow-lg lg:block ${SPOTS[k % SPOTS.length]}`} />
      ))}
      <div className="relative mx-auto max-w-2xl text-center">
        <p className="font-script text-2xl text-teal">Testimonials</p>
        <h2 className="mt-4 text-3xl font-bold text-ink sm:text-[42px] sm:leading-tight">What Our Happy Clients Say</h2>

        <figure className="relative mt-12 rounded-2xl bg-white p-8 text-left shadow-[0_20px_50px_rgba(60,120,255,0.12)] sm:p-10">
          <span aria-hidden="true" className="absolute bottom-4 right-6 font-serif text-[140px] leading-none text-coral/10">”</span>
          <blockquote className="relative text-[15px] leading-8 text-[#444]">“{t.quote}”</blockquote>
          <figcaption className="relative mt-8 flex items-center gap-3">
            <Image src={t.avatar} alt="" width={48} height={48} className="rounded-full lg:hidden" />
            <span>
              <b className="block text-lg text-coral">{t.name}</b>
              <span className="text-sm text-[#444]">{t.country}</span>
            </span>
          </figcaption>
        </figure>

        <div className="mt-8 flex justify-center gap-2">
          {items.map((x, k) => (
            <button
              key={x.name}
              type="button"
              aria-label={`Review from ${x.name}`}
              aria-current={k === i}
              onClick={() => setI(k)}
              className={`h-2.5 w-2.5 rounded-full transition ${k === i ? "scale-125 bg-coral" : "bg-coral/40"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
