import { cacheLife } from "next/cache";
import { DESTINATION_NAMES, TOUR_DESTINATIONS } from "@/lib/home-data";
import { getProductPage } from "@/lib/product";
import { toPlainText } from "@/lib/text";
import { getTours, type Tour } from "@/lib/woocommerce";
import { wpFetch } from "@/lib/wp-fetch";

// Data for the tour list pages (/tours/ and /product-category/…/).

const WP_API_URL = process.env.WP_API_URL ?? "https://ceylonexploreguide.com";

export type TourCategorySlug = "day-tours-activities" | "multi-day-tours";

export type ListTour = Tour & {
  /** Store API order (newest first) = "Sort by latest" on the live site. */
  order: number;
  category: TourCategorySlug;
  destinations: number[];
  /** Largest group the booking form takes, e.g. 15. */
  maxGuests: number | null;
  /** Length used by the Duration filter. */
  duration: { unit: "hour" | "day"; values: number[] } | null;
};

export type TourCategory = { id: number; slug: TourCategorySlug; name: string; description: string; count: number };

/** "3, 4 or 7 hours" → hours [3, 4, 7]; "7 Days" → days [7]. */
export function parseDuration(text: string | undefined): ListTour["duration"] {
  if (!text) return null;
  const unit = /day/i.test(text) ? "day" : /hour/i.test(text) ? "hour" : null;
  const values = [...text.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
  return unit && values.length ? { unit, values } : null;
}

export async function getListTours(): Promise<ListTour[]> {
  const tours = await getTours();
  return Promise.all(
    tours.map(async (t, order) => {
      const page = await getProductPage(t.slug);
      const max = page?.booking.maxGuests;
      return {
        ...t,
        order,
        category: t.kind === "multi" ? "multi-day-tours" : "day-tours-activities",
        destinations: TOUR_DESTINATIONS[t.id] ?? [],
        maxGuests: max ? (max.total ?? max.adults + max.children + max.babies) : null,
        duration: parseDuration(t.meta[0]),
      } satisfies ListTour;
    }),
  );
}

/** Destinations that have at least one tour, A–Z, for the search box. */
export function searchDestinations(): { id: number; name: string }[] {
  const ids = new Set(Object.values(TOUR_DESTINATIONS).flat());
  return [...ids]
    .filter((id) => DESTINATION_NAMES[id])
    .map((id) => ({ id, name: DESTINATION_NAMES[id] }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getTourCategories(): Promise<TourCategory[]> {
  "use cache";
  cacheLife("hours");
  const res = await wpFetch(`${WP_API_URL}/wp-json/wc/store/v1/products/categories`);
  if (!res.ok) throw new Error(`Store API error ${res.status}`);
  const cats: { id: number; slug: string; name: string; description: string; count: number }[] = await res.json();
  return cats
    .filter((c): c is typeof c & { slug: TourCategorySlug } => c.slug === "day-tours-activities" || c.slug === "multi-day-tours")
    .map((c) => ({ id: c.id, slug: c.slug, name: toPlainText(c.name), description: toPlainText(c.description), count: c.count }));
}
