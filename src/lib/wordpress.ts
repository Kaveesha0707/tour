import { cacheLife } from "next/cache";
import { toPlainText } from "@/lib/text";
import { wpFetch } from "@/lib/wp-fetch";

// Read-only access to the WordPress REST API (blog posts). Never write to the live site from here.
const WP_API_URL = process.env.WP_API_URL ?? "https://ceylonexploreguide.com";

type WpPost = {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  _embedded?: {
    author?: { name: string }[];
    "wp:featuredmedia"?: { source_url: string; alt_text: string; media_details?: { sizes?: Record<string, { source_url: string }> } }[];
  };
};

export type PostSummary = {
  id: number;
  slug: string;
  path: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  image: { src: string; alt: string } | null;
};

export async function getLatestPosts(count = 3): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");

  const res = await wpFetch(`${WP_API_URL}/wp-json/wp/v2/posts?per_page=${count}&_embed=wp:featuredmedia,author`);
  if (!res.ok) throw new Error(`WordPress API error ${res.status}`);
  const posts: WpPost[] = await res.json();
  return posts.map((p) => {
    const media = p._embedded?.["wp:featuredmedia"]?.[0];
    const title = toPlainText(p.title.rendered);
    return {
      id: p.id,
      slug: p.slug,
      path: `/${p.slug}/`,
      title,
      excerpt: toPlainText(p.excerpt.rendered).replace(/\s*\[(…|&hellip;|\.\.\.)\]\s*$/, "…"),
      date: p.date,
      author: p._embedded?.author?.[0]?.name ?? "Ceylon Explore Guide",
      image: media
        ? { src: media.media_details?.sizes?.medium_large?.source_url ?? media.source_url, alt: media.alt_text || title }
        : null,
    };
  });
}
