import Image from "next/image";
import { ClockIcon, HeartIcon, UserIcon } from "@/components/icons";
import { Money } from "@/components/currency/CurrencyProvider";
import { formatListPrice } from "@/lib/format";
import { liveHref, siteHref } from "@/lib/site";
import type { Tour } from "@/lib/woocommerce";

// Tour cards in the live site's "ova-product" style (used by tour lists and "You May Like").

/** "$420.00", like the live list prices. */
export const listPrice = formatListPrice;

const explore = "rounded bg-coral px-5 py-1.5 text-[15px] font-semibold text-white transition hover:bg-[#e63e4e]";

function Price({ tour, inline = false }: { tour: Tour; inline?: boolean }) {
  return (
    <div className="leading-tight">
      <span className="text-[15px] text-[#444]">From </span>
      <b className="text-xl font-semibold text-black"><Money usd={tour.price} style="list" /></b>
      {tour.regularPrice > tour.price && (
        <s className={`${inline ? "ml-1 inline" : "block"} text-[15px] font-semibold text-[#999]`}><Money usd={tour.regularPrice} style="list" /></s>
      )}
    </div>
  );
}

/** Grid card: photo with duration tag, title, price and Explore. */
export function TourGridCard({ tour, duration, sizes, priority = false }: { tour: Tour; duration?: string; sizes: string; priority?: boolean }) {
  const href = siteHref(tour.path);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_10px_30px_rgba(26,26,61,0.07)]">
      <div className="relative">
        <a href={href} className="relative block aspect-[636/426] overflow-hidden bg-mint">
          {tour.image && <Image src={tour.image.src} alt={tour.image.alt} fill sizes={sizes} className="object-cover transition duration-500 hover:scale-105" preload={priority} />}
        </a>
        <a href={liveHref("/wishlist/")} aria-label="Add to wishlist" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-teal-dark">
          <HeartIcon className="h-5 w-5" />
        </a>
        {duration && (
          <span className="absolute -bottom-4 left-5 flex items-center gap-1 rounded border border-teal bg-white px-2 py-1 text-[15px] text-teal">
            <ClockIcon className="h-4 w-4" />
            {duration}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-6 pt-9">
        <h3 className="text-xl font-semibold leading-[1.5] text-black">
          <a href={href} className="hover:text-teal-dark">
            {tour.name}
          </a>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <Price tour={tour} />
          <a href={href} className={explore}>
            Explore
          </a>
        </div>
      </div>
    </article>
  );
}

/** List row: photo left, title and summary middle, guests/duration tags and price right. */
export function TourListCard({ tour, duration, maxGuests, priority = false }: { tour: Tour; duration?: string; maxGuests: number | null; priority?: boolean }) {
  const href = siteHref(tour.path);
  const tag = "flex items-center gap-1 rounded border border-teal px-2 py-1 text-[15px] leading-none text-teal";
  return (
    <article className="grid overflow-hidden rounded-xl bg-white shadow-[0_10px_30px_rgba(26,26,61,0.06)] md:grid-cols-[400px_1fr]">
      <a href={href} className="relative block aspect-[16/10] overflow-hidden bg-mint md:aspect-auto md:min-h-[230px] md:rounded-xl">
        {tour.image && <Image src={tour.image.src} alt={tour.image.alt} fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" preload={priority} />}
      </a>
      <div className="flex flex-col gap-4 p-5 md:flex-row md:p-7 md:pr-7">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold leading-[1.25] text-black">
            <a href={href} className="hover:text-teal-dark">
              {tour.name}
            </a>
          </h2>
          {tour.summary && <p className="mt-5 line-clamp-5 text-[15.5px] leading-[1.7] text-[#555]">{tour.summary}</p>}
        </div>
        <div className="flex shrink-0 flex-row-reverse items-end justify-between gap-3 border-t border-[#eee] pt-4 md:w-[240px] md:flex-col md:items-end md:justify-start md:border-l md:border-t-0 md:pl-7 md:pt-0">
          <div className="flex gap-1.5">
            {maxGuests ? (
              <span className={tag}>
                <UserIcon className="h-4 w-4" />
                {maxGuests}
              </span>
            ) : null}
            {duration && (
              <span className={tag}>
                <ClockIcon className="h-4 w-4" />
                {duration}
              </span>
            )}
          </div>
          <div className="flex flex-col items-start gap-3 md:mt-8 md:items-end">
            <Price tour={tour} inline />
            <a href={href} className={explore}>
              Explore
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
