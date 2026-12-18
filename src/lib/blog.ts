import { cacheLife } from "next/cache";
import { siteHref, WP_SITE_URL } from "@/lib/site";
import { toPlainText } from "@/lib/text";
import { wpFetch } from "@/lib/wp-fetch";

// Read-only blog data from the WordPress REST API (/wp-json/wp/v2/...). Never writes to WordPress.

export type Term = { id: number; name: string; slug: string; count: number; path: string };

export type Post = {
  id: number;
  slug: string;
  /** Same URL as the live site: /sigiriya-rock-fortress-guide/ */
  path: string;
  title: string;
  date: string;
  /** Plain-text summary for meta descriptions. */
  summary: string;
  excerptHtml: string;
  contentHtml: string;
  image: { src: string; thumb: string; alt: string; width: number; height: number } | null;
  categories: Term[];
  tags: Term[];
  commentsOpen: boolean;
};

export type Comment = { id: number; author: string; date: string; html: string };

type WpTerm = { id: number; name: string; slug: string; count?: number; taxonomy: string };
type WpMedia = {
  source_url: string;
  alt_text: string;
  media_details?: { width?: number; height?: number; sizes?: Record<string, { source_url: string; width: number; height: number }> };
};
type WpPost = {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  comment_status: string;
  _embedded?: { "wp:featuredmedia"?: WpMedia[]; "wp:term"?: WpTerm[][] };
};

const termPath = (taxonomy: string, slug: string) => `/${taxonomy === "post_tag" ? "tag" : "category"}/${slug}/`;
const toTerm = (t: WpTerm): Term => ({
  id: t.id,
  name: toPlainText(t.name),
  slug: t.slug,
  count: t.count ?? 0,
  path: termPath(t.taxonomy, t.slug),
});

async function wpGet<T>(path: string): Promise<{ data: T; totalPages: number }> {
  const res = await wpFetch(`${WP_SITE_URL}/wp-json/wp/v2/${path}`);
  if (!res.ok) throw new Error(`WordPress API error ${res.status} for ${path}`);
  return { data: (await res.json()) as T, totalPages: Number(res.headers.get("x-wp-totalpages") ?? 1) };
}

/** Every published post, newest first (same order as the live /blog/ page). */
export async function getAllPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");

  const raw: WpPost[] = [];
  for (let page = 1; ; page++) {
    const { data, totalPages } = await wpGet<WpPost[]>(`posts?per_page=100&page=${page}&_embed=wp:featuredmedia,wp:term`);
    raw.push(...data);
    if (page >= totalPages) break;
  }
  const slugs = new Set(raw.map((p) => p.slug));
  return raw.map((p) => toPost(p, slugs));
}

function toPost(p: WpPost, postSlugs: Set<string>): Post {
  const title = toPlainText(p.title.rendered);
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  const sizes = media?.media_details?.sizes ?? {};
  const terms = (p._embedded?.["wp:term"] ?? []).flat();
  return {
    id: p.id,
    slug: p.slug,
    path: `/${p.slug}/`,
    title,
    date: p.date,
    summary: toPlainText(p.excerpt.rendered).replace(/\s*\[(…|&hellip;|\.\.\.)\]\s*$/, "…").replace(/\s+/g, " "),
    excerptHtml: p.excerpt.rendered.replace(/\[&hellip;\]/g, "[…]"),
    contentHtml: fixContentLinks(p.content.rendered, postSlugs),
    image:
      media && media.source_url
        ? {
            src: media.source_url,
            thumb: sizes.thumbnail?.source_url ?? media.source_url,
            alt: media.alt_text || title,
            width: media.media_details?.width ?? 1200,
            height: media.media_details?.height ?? 800,
          }
        : null,
    categories: terms.filter((t) => t.taxonomy === "category").map(toTerm),
    tags: terms.filter((t) => t.taxonomy === "post_tag").map(toTerm),
    commentsOpen: p.comment_status === "open",
  };
}

/**
 * Links inside a post point at the live site (https://ceylonexploreguide.com/...).
 * Send them to our own page when it is built here (other posts, tours), otherwise keep the live URL.
 */
function fixContentLinks(html: string, postSlugs: Set<string>): string {
  const origin = new URL(WP_SITE_URL).origin.replace(/\./g, "\\.");
  return html.replace(new RegExp(`href="${origin}(/[^"]*)"`, "g"), (match, path: string) => {
    if (path.startsWith("/wp-content/")) return match;
    const slug = path.split(/[?#]/)[0].replace(/^\/|\/$/g, "");
    if (postSlugs.has(slug)) return `href="${path}"`;
    const href = siteHref(path);
    return href.startsWith("/") ? `href="${href}"` : match;
  });
}

export async function getPost(slug: string): Promise<Post | null> {
  const posts = await getAllPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}

/** The posts just before and after this one (by date), for the "Prev / Next" links. */
export async function getNeighbours(slug: string): Promise<{ prev: Post | null; next: Post | null }> {
  const posts = await getAllPosts(); // newest first
  const i = posts.findIndex((p) => p.slug === slug);
  return { prev: posts[i + 1] ?? null, next: i > 0 ? posts[i - 1] : null };
}

/** Blog categories and tags that have posts (the sidebar lists). */
export async function getTerms(taxonomy: "categories" | "tags"): Promise<Term[]> {
  "use cache";
  cacheLife("hours");

  const { data } = await wpGet<WpTerm[]>(`${taxonomy}?per_page=100&hide_empty=true&orderby=name`);
  return data.map((t) => toTerm({ ...t, taxonomy: taxonomy === "tags" ? "post_tag" : "category" }));
}

/** Approved comments of a post, oldest first. */
export async function getComments(postId: number): Promise<Comment[]> {
  "use cache";
  cacheLife("hours");

  const { data } = await wpGet<
    { id: number; author_name: string; date: string; content: { rendered: string } }[]
  >(`comments?post=${postId}&per_page=100&order=asc`);
  return data.map((c) => ({
    id: c.id,
    author: toPlainText(c.author_name) || "Guest",
    date: c.date,
    html: c.content.rendered,
  }));
}

/** Format a WordPress date (site local time, no zone) as "December 1, 2026". Use with new Date(`${date}Z`). */
export const postDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
