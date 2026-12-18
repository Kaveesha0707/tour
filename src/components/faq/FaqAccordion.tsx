"use client";

import { useId, useState } from "react";
import type { FaqItem } from "@/lib/faq";

// One column of questions, like the live Elementor accordion: the first one starts open
// and opening another closes it.
export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <div className="space-y-[2px]">
      {items.map((item, i) => {
        const on = open === i;
        return (
          <div key={i} className={on ? "rounded-[10px] border border-[#e6e8ec] px-7 py-[26px]" : "px-7 py-[10px]"}>
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={on}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-start gap-[10px] text-left text-base font-semibold leading-[1.1] text-ink hover:text-teal-dark"
              >
                <span aria-hidden="true" className="mt-[1px] w-[14px] shrink-0 text-lg leading-none">
                  {on ? "–" : "+"}
                </span>
                <span>{item.q}</span>
              </button>
            </h3>
            <div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              hidden={!on}
              className="faq-answer mt-[14px] pl-[29px] text-base leading-[26px] text-[#444]"
              dangerouslySetInnerHTML={{ __html: item.a }}
            />
          </div>
        );
      })}
    </div>
  );
}
