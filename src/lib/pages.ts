import { cacheLife } from "next/cache";
import { siteHref, WP_SITE_URL } from "@/lib/site";
import { toPlainText } from "@/lib/text";
import { wpFetch } from "@/lib/wp-fetch";

// Plain WordPress pages (Privacy Policy, Terms & Conditions, Cancellation Policy). Read-only REST API.

export type WpPage = { id: number; slug: string; title: string; html: string; modified: string };

export async function getWpPage(slug: string): Promise<WpPage | null> {
  "use cache";
  cacheLife("hours");

  const res = await wpFetch(`${WP_SITE_URL}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=id,slug,title,content,modified`);
  if (!res.ok) throw new Error(`WordPress API error ${res.status} for page ${slug}`);
  const [page] = (await res.json()) as { id: number; slug: string; title: { rendered: string }; content: { rendered: string }; modified: string }[];
  if (!page) return null;
  return { id: page.id, slug: page.slug, title: toPlainText(page.title.rendered), html: internalLinks(page.content.rendered), modified: page.modified };
}

/** Links to pages that are built here stay on this site; everything else keeps its live URL. */
function internalLinks(html: string): string {
  const origin = new URL(WP_SITE_URL).origin.replace(/\./g, "\\.");
  return html.replace(new RegExp(`href="${origin}(/[^"]*)"`, "g"), (match, path: string) => {
    const href = siteHref(path);
    return href.startsWith("/") ? `href="${href}"` : match;
  });
}
