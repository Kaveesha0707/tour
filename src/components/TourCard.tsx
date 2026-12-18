import Image from "next/image";
import { StarIcon } from "@/components/icons";
import { siteHref } from "@/lib/site";
import { Money } from "@/components/currency/CurrencyProvider";
import type { Tour } from "@/lib/woocommerce";

const KIND_LABEL = { activity: "Activity", day: "Day trip", multi: "Multi-day tour" } as const;

// Card in the same style as the live home page rows.
export default function TourCard({ tour, priority = false }: { tour: Tour; priority?: boolean }) {
  const topRated = tour.reviewCount >= 5 && tour.rating >= 4.5;
  return (
    <a href={siteHref(tour.path)} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mint">
        {tour.image && (
          <Image
            src={tour.image.src}
            alt={tour.image.alt}
            fill
            sizes="(min-width: 1100px) 300px, (min-width: 768px) 33vw, 76vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            preload={priority}
          />
        )}
        {topRated ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-deep px-2.5 py-1 text-xs font-semibold text-white">Top rated</span>
        ) : tour.kind === "multi" ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-deep">Private tour</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6d7f7b]">{KIND_LABEL[tour.kind]}</span>
        <h3 className="mt-2 line-clamp-3 text-[16.5px] font-bold leading-snug text-deep group-hover:underline">{tour.name}</h3>
        {tour.meta.length > 0 && (
          <p className="mt-2 text-[13.5px] text-muted">{tour.meta.join("  ·  ")}</p>
        )}
        {tour.reviewCount > 0 ? (
          <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-deep">
            <StarIcon className="h-4 w-4 text-[#f5a623]" />
            {tour.rating.toFixed(1)} <span className="font-normal text-muted">({tour.reviewCount})</span>
          </p>
        ) : (
          <p className="mt-3 text-sm font-semibold text-teal-dark">New on Ceylon Explore Guide</p>
        )}
        <p className="mt-auto pt-4 text-sm text-muted">
          From <b className="text-[19px] font-extrabold text-deep"><Money usd={tour.price} style="whole" /></b> per person
        </p>
      </div>
    </a>
  );
}
