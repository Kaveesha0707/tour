import { cacheLife } from "next/cache";
import { MAIN_MENU, WP_SITE_URL } from "@/lib/site";
import { getListTours, type ListTour } from "@/lib/tours";
import { wpFetch } from "@/lib/wp-fetch";

// /brw_activity/<slug>/ – the "Activities" menu. The activity of each tour is an ova-brw taxonomy that
// the REST API does not expose, so we read which tours are listed on the live activity page (read-only).

export type Activity = { slug: string; name: string; path: string };

export function getActivities(): Activity[] {
  const menu = MAIN_MENU.find((m) => m.label === "Activities")?.children ?? [];
  return menu.map((l) => ({ slug: l.path.split("/").filter(Boolean).pop()!, name: l.label, path: l.path }));
}

export const getActivity = (slug: string) => getActivities().find((a) => a.slug === slug) ?? null;

/** Product ids listed on the live archive page, in its order. */
export function parseActivityProductIds(html: string): number[] {
  // Each tour card is <div class="ova-product product type-product post-9931 …">.
  const ids = [...html.matchAll(/<(?:div|li)[^>]*class="[^"]*\bova-product\b[^"]*\bpost-(\d+)/g)].map((m) => Number(m[1]));
  return [...new Set(ids)];
}

export async function getActivityTours(slug: string): Promise<ListTour[]> {
  "use cache";
  cacheLife("hours");

  const res = await wpFetch(`${WP_SITE_URL}/brw_activity/${encodeURIComponent(slug)}/`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Activity page error ${res.status} for ${slug}`);
  const ids = parseActivityProductIds(await res.text());
  const tours = await getListTours();
  return ids.map((id) => tours.find((t) => t.id === id)).filter((t): t is ListTour => !!t);
}
