import Image from "next/image";
import { Money } from "@/components/currency/CurrencyProvider";
import type { ReactNode } from "react";
import { CalendarIcon, CarIcon, CheckCircleIcon, CheckIcon, ChevronDownIcon, CrossIcon, PeopleIcon, PinIcon, StarIcon } from "@/components/icons";
import type { DiscountRow, Faq, Feature, PlanStep } from "@/lib/product";

// Server-rendered parts of the tour page, styled like the live product page.

export function Gallery({ images, title }: { images: { src: string; alt: string }[]; title: string }) {
  if (!images.length) return null;
  const [first, ...rest] = images;
  const side = rest.slice(0, 4);
  return (
    <>
      {/* Mobile: swipe through all photos */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:hidden">
        {images.map((img, i) => (
          <div key={img.src} className="relative aspect-[4/3] w-[88%] shrink-0 snap-center overflow-hidden rounded-2xl bg-mint">
            <Image src={img.src} alt={img.alt || title} fill sizes="88vw" className="object-cover" preload={i === 0} />
          </div>
        ))}
      </div>
      {/* Tablet and desktop: one big photo and a 2 x 2 grid */}
      <div className="hidden h-[460px] gap-2 overflow-hidden rounded-3xl md:grid md:grid-cols-[1fr_1fr] lg:grid-cols-[1fr_1fr]">
        <div className="relative bg-mint">
          <Image src={first.src} alt={first.alt || title} fill sizes="(min-width: 1280px) 600px, 50vw" className="object-cover" preload />
        </div>
        <div className="grid grid-cols-2 grid-rows-2 gap-2">
          {side.map((img) => (
            <div key={img.src} className="relative bg-mint">
              <Image src={img.src} alt={img.alt || title} fill sizes="(min-width: 1280px) 300px, 25vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const FEATURE_ICONS: Record<string, (p: { className?: string }) => ReactNode> = {
  calander: CalendarIcon,
  car: CarIcon,
  people: PeopleIcon,
  location: PinIcon,
};

export function Features({ items }: { items: Feature[] }) {
  if (!items.length) return null;
  return (
    <ul className="no-scrollbar -mx-4 mt-6 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
      {items.map((f) => {
        const Icon = FEATURE_ICONS[f.icon];
        return (
          <li key={f.title} className="w-[44%] shrink-0 rounded-2xl border border-[#e3ebe9] bg-white p-4 sm:w-[30%] lg:w-auto">
            {Icon ? <Icon className="h-6 w-6 text-teal-dark" /> : <CheckCircleIcon className="h-6 w-6 text-teal-dark" />}
            <b className="mt-3 block text-[15px] font-bold text-deep">{f.title}</b>
            <span className="mt-0.5 block text-sm leading-snug text-[#8a9a97]">{f.text}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** HTML from WordPress (our own content), styled like the live description. */
export function Prose({ html }: { html: string }) {
  if (!html.trim()) return null;
  return <div className="ceg-prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Block({ id, title, children, last }: { id?: string; title?: string; children: ReactNode; last?: boolean }) {
  return (
    <section id={id} className={`scroll-mt-28 py-9 ${last ? "" : "border-b border-[#e3ebe9]"}`}>
      {title && <h2 className="mb-5 text-[26px] font-extrabold leading-tight text-deep">{title}</h2>}
      {children}
    </section>
  );
}

export function Tick({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e3f5f1] text-teal-dark">
      <CheckIcon className="h-3 w-3" />
    </span>
  ) : (
    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fdecee] text-[#e0505d]">
      <CrossIcon className="h-3 w-3" />
    </span>
  );
}

export function IncludedExcluded({ included, excluded }: { included: string[]; excluded: string[] }) {
  if (!included.length && !excluded.length) return null;
  const list = (items: string[], ok: boolean) => (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[15.5px] leading-relaxed text-[#2f403d]">
          <Tick ok={ok} />
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <Block id="tour-included-excluded" title="What's included">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-10">
        {list(included, true)}
        {list(excluded, false)}
      </div>
    </Block>
  );
}

function Accordion({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  return (
    <details className="group rounded-xl border border-[#e3ebe9] bg-[#f5f6f6] open:bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-3.5 py-3.5 [&::-webkit-details-marker]:hidden">
        {summary}
        <ChevronDownIcon className="ml-auto h-5 w-5 shrink-0 text-deep transition group-open:rotate-180" />
      </summary>
      {children ? <div className="ceg-prose px-4 pb-4 text-[15px]">{children}</div> : null}
    </details>
  );
}

export function Itinerary({ steps }: { steps: PlanStep[] }) {
  if (!steps.length) return null;
  return (
    <Block id="tour-plan" title="Itinerary">
      <div className="space-y-2.5">
        {steps.map((s) => (
          <Accordion
            key={s.label + s.title}
            summary={
              <>
                <span className="shrink-0 rounded-full bg-[#e3f5f1] px-2.5 py-0.5 text-[13px] font-bold text-teal-dark">{s.label}</span>
                <b className="text-[16px] font-bold text-[#2f403d]">{s.title}</b>
              </>
            }
          >
            {s.html ? <div dangerouslySetInnerHTML={{ __html: s.html }} /> : null}
          </Accordion>
        ))}
      </div>
    </Block>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  if (!items.length) return null;
  return (
    <Block id="tour-faq" title="Frequently asked questions">
      <div className="space-y-2.5">
        {items.map((f) => (
          <Accordion key={f.question} summary={<b className="text-[15.5px] font-bold text-[#2f403d]">{f.question}</b>}>
            <div dangerouslySetInnerHTML={{ __html: f.html }} />
          </Accordion>
        ))}
      </div>
    </Block>
  );
}

export function Reviews({ rating, count }: { rating: number; count: number }) {
  return (
    <section id="reviews" className="scroll-mt-28 py-9">
      <h2 className="mb-6 text-2xl font-bold text-black">Reviews</h2>
      <div className="space-y-2 px-6">
        {[5, 4, 3, 2, 1].map((n) => (
          <div key={n} className="flex items-center gap-2">
            <span className="flex w-[78px] shrink-0">
              {[1, 2, 3, 4, 5].map((i) => (
                <StarIcon key={i} className={`h-[15px] w-[15px] ${i <= n ? "text-[#fcb813]" : "text-[#e6e6e6]"}`} />
              ))}
            </span>
            <span className="h-1 flex-1 rounded-full bg-[#e8e8e8]">
              {count > 0 && n === Math.round(rating) && <span className="block h-full rounded-full bg-[#fcb813]" />}
            </span>
          </div>
        ))}
      </div>
      {/* Same filter pills as the live review plugin (only "All stars" exists while there are no photo / verified reviews). */}
      <div className="mt-8 flex flex-wrap gap-2 text-[12.5px] font-semibold" aria-hidden="true">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe5e4] px-3 py-1 text-[#06241d]"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor"><path d="M9 4 7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4H9Zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" /></svg> With images (0)</span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe5e4] px-3 py-1 text-[#06241d]"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8" /></svg> Verified (0)</span>
        <span className="inline-flex items-center rounded-full bg-[#06241d] px-3 py-1 text-white">All stars({count})</span>
      </div>
      <p className="mt-4 text-[15px] text-[#444]">
        {count > 0 ? `${rating.toFixed(1)} out of 5 from ${count} review${count === 1 ? "" : "s"}.` : "There are no reviews yet."}
      </p>
      <p className="mt-4 text-[15px] text-[#444]">Only logged in customers who have purchased this product may leave a review.</p>
    </section>
  );
}

export function DiscountTable({ rows }: { rows: DiscountRow[] }) {
  if (!rows.length) return null;
  return (
    <div className="mt-8 rounded-3xl border border-[#e3ebe9] bg-white p-5 sm:p-7">
      <h3 className="mb-4 text-2xl font-semibold text-black">Global Discount</h3>
      <table className="w-full text-left text-[13.5px]">
        <thead className="bg-teal text-white">
          <tr>
            <th className="p-2 font-semibold">Min - Max (Persons)</th>
            <th className="p-2 font-semibold">Adult Price</th>
            <th className="p-2 font-semibold">Child Price</th>
            <th className="p-2 font-semibold">Baby Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.min} className={i % 2 ? "" : "bg-[#f5f6f6]"}>
              <td className="p-2">
                {r.min} - {r.max}
              </td>
              <td className="p-2"><Money usd={r.adult} style="list" /></td>
              <td className="p-2"><Money usd={r.child} style="list" /></td>
              <td className="p-2"><Money usd={r.baby} style="list" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
