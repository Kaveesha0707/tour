import { cacheLife } from "next/cache";
import { getDestinationsPage, inner } from "@/lib/destinations";
import { siteHref, WP_SITE_URL } from "@/lib/site";
import { toPlainText } from "@/lib/text";
import { getStoreProducts, toTour, type Tour } from "@/lib/woocommerce";
import { wpFetch } from "@/lib/wp-fetch";

// One destination page, e.g. /tour_destination/sigiriya/.
// Destinations are not in the WordPress REST API, so we read the live page's HTML (read-only, cached):
// - the hero photo and "📍 Province" chip (set per page in the site's custom CSS),
// - the guide content block (class "cdx": facts, things to do, map, transport table, hotels, food, tips, FAQ),
// - the tours listed under "Explore".

export type Destination = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  hero: { image: string; chip: string; subtitle: string };
  html: string;
  faq: { q: string; a: string }[];
  tours: Tour[];
};

const DEST_PREFIX = "/tour_destination/";

/** Slugs of the destinations listed on /destinations/. */
export async function getDestinationSlugs(): Promise<string[]> {
  const page = await getDestinationsPage();
  return [...new Set((page?.all.cards ?? []).map((c) => c.href.match(/\/tour_destination\/([^/?#]+)/)?.[1]).filter((s): s is string => !!s))];
}

export async function getDestination(slug: string): Promise<Destination | null> {
  "use cache";
  cacheLife("hours");

  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  const res = await wpFetch(`${WP_SITE_URL}${DEST_PREFIX}${slug}/`, { headers: { Accept: "text/html" } });
  if (!res.ok) return null;
  const html = await res.text();
  if (!/single-destination/.test(html.match(/<body[^>]*>/)?.[0] ?? "")) return null;

  const parsed = parseDestination(slug, html);
  if (!parsed) return null;

  const products = await getStoreProducts();
  const byId = new Map(products.map((p) => [p.id, p]));
  const tours = parsed.tourIds.map((id) => byId.get(id)).filter((p) => p !== undefined).map(toTour);
  return { ...parsed.page, tours };
}

// ---------- parsing ----------

const text = (s: string | undefined) => toPlainText(s ?? "").replace(/\s+/g, " ").trim();
const cssContent = (s: string | undefined) => (s ?? "").replace(/\\([0-9a-f]{1,6})\s?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));

export function parseDestination(slug: string, html: string): { page: Omit<Destination, "tours">; tourIds: number[] } | null {
  const body = html.match(/<body[^>]*class="([^"]*)"/)?.[1] ?? "";
  const postId = body.match(/postid-(\d+)/)?.[1] ?? "";
  const title = text(html.match(/<h1 class="header_title">([\s\S]*?)<\/h1>/)?.[1]) || text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]);
  const content = inner(html, "cdx")?.html;
  if (!content) return null;

  // Hero: per-page rules look like `.postid-999.single-destination … {background-image:url(…)}`.
  const heroCss = html.slice(html.indexOf("/* CEG destination hero START"), html.indexOf("/* CEG destination hero END"));
  const own = postId ? [...heroCss.matchAll(new RegExp(`\\.postid-${postId}\\.single-destination[^{]*\\{background-image:url\\(([^)]+)\\)`, "g"))].map((m) => m[1]) : [];
  const chip = postId ? heroCss.match(new RegExp(`\\.postid-${postId}\\.single-destination[^{]*::before\\{content:"([^"]*)"`))?.[1] : undefined;
  const generic = (pseudo: string) => heroCss.match(new RegExp(`\\.header_title::${pseudo}\\{content:"([^"]*)"`))?.[1];
  const featured = html.match(/<li class="item-img featured-img">[\s\S]*?<img[^>]*src="([^"]+)"/)?.[1] ?? "";
  const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
  const image = own[0] || featured || ogImage;

  const related = html.slice(html.indexOf("ova-destination-related-wrapper"));
  const tourIds = related.includes("ova-destination-related-wrapper")
    ? [...new Set([...related.split("</footer>")[0].matchAll(/class="ova-product product [^"]*\bpost-(\d+)/g)].map((m) => Number(m[1])))]
    : [];

  const faq = [...content.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => ({ q: text(m[1]), a: text(m[2]) }));

  return {
    page: {
      slug,
      title,
      seoTitle: text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]) || title,
      description: toPlainText(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "") || text(content.match(/<p>([\s\S]*?)<\/p>/)?.[1]),
      hero: {
        image,
        chip: cssContent(chip ?? generic("before") ?? "📍 Sri Lanka"),
        subtitle: cssContent(generic("after") ?? ""),
      },
      html: cleanContent(content),
      faq,
    },
    tourIds,
  };
}

/** Tidy the WordPress HTML: real map, working links, no stray paragraph tags. */
function cleanContent(html: string): string {
  const origin = new URL(WP_SITE_URL).origin.replace(/\./g, "\\.");
  return (
    html
      // wpautop leftovers such as `<i>🦁</i></p>` and `<p><a …>…</a></div>`
      .replace(/<\/i>\s*<\/p>/g, "</i>")
      .replace(/<p>\s*(<a\b[^>]*>[\s\S]*?<\/a>)\s*(?=<\/div>)/g, "$1")
      .replace(/<p>\s*<\/p>/g, "")
      // Wide transport tables scroll sideways on small phones instead of breaking the page
      .replace(/<table class="cdx-tbl">([\s\S]*?)<\/table>/g, '<div class="cdx-tblwrap"><table class="cdx-tbl">$1</table></div>')
      // Map placeholder → Google Maps embed (no API key needed)
      .replace(/<div class="cdx-map" data-q="([^"]*)"(?: data-z="(\d+)")?[^>]*><\/div>/g, (_, q: string, z?: string) => {
        const place = toPlainText(q);
        const src = `https://maps.google.com/maps?q=${encodeURIComponent(place)}&t=m&z=${z ?? "12"}&output=embed`;
        return `<div class="cdx-map"><iframe src="${src}" loading="lazy" title="Map of ${place.replace(/"/g, "&quot;")}" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>`;
      })
      // Site links: our page when built here, otherwise the live site.
      .replace(new RegExp(`href="(?:${origin})?(/[^"]*)"`, "g"), (_, path: string) => `href="${siteHref(path)}"`)
  );
}

export const destinationHref = (slug: string) => `${DEST_PREFIX}${slug}/`;
