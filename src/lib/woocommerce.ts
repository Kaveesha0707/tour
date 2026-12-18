import { cacheLife } from "next/cache";
import { TOUR_DURATIONS } from "@/lib/home-data";
import { toPlainText } from "@/lib/text";
import { wpFetch } from "@/lib/wp-fetch";

// Read-only access to the WooCommerce Store API. Never write to the live site from here.
const WP_API_URL = process.env.WP_API_URL ?? "https://ceylonexploreguide.com";

export type StoreImage = { id: number; src: string; alt: string; name: string };

export type StoreProduct = {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  images: StoreImage[];
  categories: { id: number; slug: string }[];
  average_rating: string;
  review_count: number;
  prices: { price: string; regular_price: string; sale_price?: string; currency_code: string; currency_minor_unit: number };
  on_sale?: boolean;
};

export type Tour = {
  id: number;
  name: string;
  slug: string;
  /** Path on our site, e.g. /product/udawalawe-safari/ */
  path: string;
  summary: string;
  image: { src: string; alt: string } | null;
  /** Price in the store's currency, e.g. 15.15 */
  price: number;
  /** Price before a sale. Same as price when the tour is not on sale. */
  regularPrice: number;
  currency: string;
  /** Card type, worked out the same way as on the live site. */
  kind: TourKind;
  /** Small facts under the title, e.g. ["5 hours", "Pick-up included", "Private"] */
  meta: string[];
  rating: number;
  reviewCount: number;
};

export type TourKind = "activity" | "day" | "multi";

const MULTI_DAY_CATEGORY = "multi-day-tours";

// Same rules as the live home page: multi-day category, "Colombo …" day trips, everything else is an activity.
function tourKind(p: StoreProduct, name: string): TourKind {
  if (p.categories.some((c) => c.slug === MULTI_DAY_CATEGORY)) return "multi";
  return /^colombo/i.test(name) ? "day" : "activity";
}

function tourMeta(id: number, name: string, kind: TourKind): string[] {
  const meta: string[] = [];
  const duration = TOUR_DURATIONS[id];
  if (duration) meta.push(duration);
  else {
    const m = name.match(/(\d+)\s*(day|hour)/i);
    if (m) meta.push(`${m[1]} ${m[2].toLowerCase()}${Number(m[1]) > 1 ? "s" : ""}`);
  }
  if (/pick.?up/i.test(name) || kind !== "activity") meta.push("Pick-up included");
  else if (id === 6066) meta.push("Pick-up available");
  if (/private/i.test(name) || kind === "multi") meta.push("Private");
  return meta.slice(0, 3);
}


export function toTour(p: StoreProduct): Tour {
  const img = p.images[0];
  const name = toPlainText(p.name);
  const kind = tourKind(p, name);
  return {
    id: p.id,
    name,
    slug: p.slug,
    path: `/product/${p.slug}/`,
    summary: toPlainText(p.short_description),
    image: img ? { src: img.src, alt: toPlainText(img.alt || p.name) } : null,
    price: salePrice(p) / 10 ** p.prices.currency_minor_unit,
    regularPrice: Number(p.prices.regular_price) / 10 ** p.prices.currency_minor_unit,
    currency: p.prices.currency_code,
    kind,
    meta: tourMeta(p.id, name, kind),
    rating: Number(p.average_rating) || 0,
    reviewCount: p.review_count || 0,
  };
}

/** All published products, straight from the Store API (cached for an hour). */
export async function getStoreProducts(): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("hours");

  const res = await wpFetch(`${WP_API_URL}/wp-json/wc/store/v1/products?per_page=100`);
  if (!res.ok) throw new Error(`Store API error ${res.status}`);
  return res.json();
}

export async function getTours(): Promise<Tour[]> {
  return (await getStoreProducts()).map(toTour);
}

export { formatExactPrice, formatPrice } from "@/lib/format";

/**
 * For ova-brw tours the Store API can report `price` = regular price while `on_sale` is true and
 * `sale_price` holds the real price (the live site shows "$60.00 ~~$80.00~~"). Use the sale price then.
 */
function salePrice(p: StoreProduct): number {
  const price = Number(p.prices.price);
  const sale = Number(p.prices.sale_price);
  return p.on_sale && sale > 0 && sale < price ? sale : price;
}
