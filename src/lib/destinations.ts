import { cacheLife } from "next/cache";
import { siteHref, WP_SITE_URL } from "@/lib/site";
import { toPlainText } from "@/lib/text";
import { wpFetch } from "@/lib/wp-fetch";

// The live /destinations/ page is one custom HTML block in WordPress (page "destinations").
// We read that block (read-only REST API) and pull out its text, photos and the 27 destination
// cards, so edits made in WordPress show up here too. The look and the filters are rebuilt in React.

export type DestFilter = string; // "all", "ty:<type>" or "pr:<province>"

export type DestCategory = { filter: DestFilter; image: string; icon: string; title: string; text: string; count: string };
export type DestCard = {
  href: string;
  types: string[];
  province: string;
  name: string;
  image: string;
  tags: string[];
  title: string;
  location: string;
  description: string;
  go: string;
};
export type DestProvince = { filter: DestFilter; name: string; count: string; places: string };

export type DestinationsPage = {
  title: string;
  description: string;
  hero: { image: string; eyebrow: string; title: string; highlight: string; text: string; placeholder: string; stats: { value: string; label: string }[] };
  interest: { eyebrow: string; title: string; categories: DestCategory[] };
  all: { title: string; chips: { filter: DestFilter; label: string }[]; cards: DestCard[]; empty: string };
  provinces: { eyebrow: string; title: string; items: DestProvince[] };
  cta: { title: string; text: string; href: string; label: string };
};

export async function getDestinationsPage(): Promise<DestinationsPage | null> {
  "use cache";
  cacheLife("hours");

  const res = await wpFetch(`${WP_SITE_URL}/wp-json/wp/v2/pages?slug=destinations&_fields=title,content`);
  if (!res.ok) throw new Error(`WordPress API error ${res.status} for page destinations`);
  const [page] = (await res.json()) as { title: { rendered: string }; content: { rendered: string } }[];
  if (!page) return null;
  return parseDestinations(toPlainText(page.title.rendered), page.content.rendered);
}

// ---------- parsing helpers ----------

const text = (html: string | undefined) => toPlainText(html ?? "").replace(/\s+/g, " ").trim();

/** Inner HTML of the first element with this class (handles nested tags of the same name). */
export function inner(html: string, cls: string, from = 0): { html: string; end: number } | null {
  const open = new RegExp(`<(\\w+)[^>]*class="(?:[^"]*\\s)?${cls}(?:\\s[^"]*)?"[^>]*>`, "g");
  open.lastIndex = from;
  const m = open.exec(html);
  if (!m) return null;
  const tag = m[1];
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = m.index + m[0].length;
  let depth = 1;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    depth += t[1] ? -1 : 1;
    if (depth === 0) return { html: html.slice(m.index + m[0].length, t.index), end: t.index + t[0].length };
  }
  return null;
}

/** Every element with this class, in order, as [openingTag, innerHtml]. */
function all(html: string, cls: string): { open: string; html: string }[] {
  const out: { open: string; html: string }[] = [];
  let from = 0;
  for (;;) {
    const open = new RegExp(`<\\w+[^>]*class="(?:[^"]*\\s)?${cls}(?:\\s[^"]*)?"[^>]*>`, "g");
    open.lastIndex = from;
    const m = open.exec(html);
    const got = m && inner(html, cls, m.index);
    if (!m || !got) return out;
    out.push({ open: m[0], html: got.html });
    from = got.end;
  }
}

const attr = (tag: string, name: string) => toPlainText(tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? "");
const bgImage = (html: string) => html.match(/background-image:url\(['"]?([^'")]+)/)?.[1] ?? "";
const tagText = (html: string, tag: string) => text(html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1]);
const arrowless = (s: string) => s.replace(/\s*[→]\s*$/, "");

export function parseDestinations(title: string, html: string): DestinationsPage | null {
  const heroOpen = html.match(/<div class="cd-hero"[^>]*>/)?.[0] ?? "";
  const hero = inner(html, "cd-hero")?.html ?? "";
  const h1 = hero.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
  const sections = all(html, "cd-sec");
  const interest = sections.find((s) => s.html.includes("cd-cats"))?.html ?? "";
  const grid = sections.find((s) => s.html.includes("cd-grid"))?.html ?? "";
  const provs = sections.find((s) => s.html.includes("cd-provs"))?.html ?? "";
  const cta = inner(html, "cd-cta")?.html ?? "";

  const cards: DestCard[] = all(grid, "cd-card").map(({ open, html: c }) => ({
    href: siteHref(attr(open, "href")),
    types: attr(open, "data-ty").split(/\s+/).filter(Boolean),
    province: attr(open, "data-pr"),
    name: attr(open, "data-name"),
    image: bgImage(c),
    tags: [...(inner(c, "cd-tags")?.html ?? "").matchAll(/<i[^>]*>([\s\S]*?)<\/i>/g)].map((m) => text(m[1])),
    title: text(inner(c, "cd-t")?.html),
    location: text(inner(c, "cd-loc")?.html),
    description: text(inner(c, "cd-d")?.html),
    go: arrowless(text(inner(c, "cd-go")?.html)),
  }));
  if (!cards.length) return null;

  const ctaLink = cta.match(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/);

  return {
    title,
    description: text(hero.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1]),
    hero: {
      image: bgImage(heroOpen),
      eyebrow: text(inner(hero, "cd-eye")?.html),
      title: text(h1.replace(/<span[\s\S]*$/, "")),
      highlight: text(h1.match(/<span[^>]*>([\s\S]*?)<\/span>/)?.[1]),
      text: text(hero.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1]),
      placeholder: attr(hero.match(/<input[^>]*>/)?.[0] ?? "", "placeholder"),
      stats: [...(inner(hero, "cd-stats")?.html ?? "").matchAll(/<span[^>]*><b>([\s\S]*?)<\/b>([\s\S]*?)<\/span>/g)].map((m) => ({
        value: text(m[1]),
        label: text(m[2]),
      })),
    },
    interest: {
      eyebrow: text(inner(interest, "cd-eye2")?.html),
      title: tagText(interest, "h2"),
      categories: all(interest, "cd-cat").map(({ open, html: c }) => {
        const body = inner(c, "cd-cbd")?.html ?? "";
        return {
          filter: attr(open, "data-f"),
          image: bgImage(c),
          icon: text(inner(c, "cd-cic")?.html),
          title: tagText(body, "b"),
          text: tagText(body, "small"),
          count: arrowless(tagText(body, "em")),
        };
      }),
    },
    all: {
      title: text(grid.match(/<h2[^>]*>([\s\S]*?)<span/)?.[1]),
      chips: [...(inner(grid, "cd-chips")?.html ?? "").matchAll(/<button[^>]*data-f="([^"]*)"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => ({
        filter: toPlainText(m[1]),
        label: text(m[2]),
      })),
      cards,
      empty: text(inner(grid, "cd-empty")?.html),
    },
    provinces: {
      eyebrow: text(inner(provs, "cd-eye2")?.html),
      title: tagText(provs, "h2"),
      items: all(provs, "cd-prov").map(({ open, html: p }) => ({
        filter: attr(open, "data-f"),
        name: text(inner(p, "cd-pn")?.html),
        count: text(inner(p, "cd-pc")?.html),
        places: text(inner(p, "cd-pl")?.html),
      })),
    },
    cta: {
      title: tagText(cta, "h3"),
      text: tagText(cta, "p"),
      href: siteHref(ctaLink?.[1] ?? "/product-category/multi-day-tours/"),
      label: arrowless(text(ctaLink?.[2])),
    },
  };
}
