import { cacheLife } from "next/cache";
import { getWpPage } from "@/lib/pages";
import { siteHref, WP_SITE_URL } from "@/lib/site";
import { toPlainText } from "@/lib/text";

// /faq/ – reads the WordPress page "faq" (Elementor) so text edited there shows up here.
// Layout of the live page: banner picture, heading + description, then sections that each have
// a title and two columns of questions, and a "Can't find what you are looking for?" button.

export type FaqItem = { q: string; a: string };
export type FaqSection = { title: string; columns: FaqItem[][] };
export type FaqPage = {
  banner: { src: string; width: number; height: number } | null;
  title: string;
  description: string;
  sections: FaqSection[];
  cta: { title: string; label: string; href: string } | null;
};

const clean = (html: string) => toPlainText(html).replace(/\u200b/g, "").trim();

/** Answer HTML with only simple tags kept. */
function answerHtml(html: string): string {
  const s = html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(\/?)(?!\/?(?:p|br|strong|b|em|i|ul|ol|li|a)\b)[^>]*>/gi, "")
    .replace(/<(p|ul|ol|li|strong|b|em|i)\s[^>]*>/gi, "<$1>")
    .replace(/<a\s[^>]*href="([^"]*)"[^>]*>/gi, (_m, href: string) => {
      const origin = new URL(WP_SITE_URL).origin;
      const h = href.startsWith(origin) ? siteHref(href.slice(origin.length) || "/") : href;
      const ext = /^https?:/.test(h);
      return `<a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ""}>`;
    })
    .trim();
  return /^<p>/i.test(s) ? s : `<p>${s}</p>`;
}

function accordion(html: string): FaqItem[] {
  return [...html.matchAll(/class="elementor-accordion-title"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="elementor-tab-content[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/g)]
    .map((m) => ({ q: clean(m[1]), a: answerHtml(m[2]) }))
    .filter((i) => i.q);
}

export function parseFaq(html: string, fallbackTitle: string): FaqPage {
  const parts = html.split(/elementor-top-section/).slice(1);
  const page: FaqPage = { banner: null, title: fallbackTitle, description: "", sections: [], cta: null };

  for (const part of parts) {
    if (part.includes("elementor-accordion-item")) {
      // Columns of an inner section, each with an optional title and one accordion.
      const cols = part.split(/elementor-inner-column/).slice(1);
      const title = clean(part.match(/<h[2-6][^>]*class="title"[^>]*>([\s\S]*?)<\/h[2-6]>/)?.[1] ?? "");
      const columns = (cols.length ? cols : [part]).map(accordion).filter((c) => c.length);
      if (columns.length) page.sections.push({ title, columns });
      continue;
    }
    const button = part.match(/<a[^>]*href="([^"]+)"[^>]*class="[^"]*elementor-button[\s\S]*?elementor-button-text">([\s\S]*?)<\/span>/)
      ?? part.match(/<a[^>]*class="[^"]*elementor-button[^"]*"[^>]*href="([^"]+)"[\s\S]*?elementor-button-text">([\s\S]*?)<\/span>/);
    const heading = clean(part.match(/<h[1-6][^>]*class="title"[^>]*>([\s\S]*?)<\/h[1-6]>/)?.[1] ?? "");
    if (button) {
      const origin = new URL(WP_SITE_URL).origin;
      const href = button[1].startsWith(origin) ? siteHref(button[1].slice(origin.length) || "/") : button[1];
      page.cta = { title: heading, label: clean(button[2]), href };
      continue;
    }
    if (!page.sections.length) {
      const img = part.match(/<img[^>]*>/)?.[0];
      if (img && !page.banner) {
        const src = img.match(/\ssrc="([^"]+)"/)?.[1];
        const width = Number(img.match(/\swidth="(\d+)"/)?.[1] ?? 600);
        const height = Number(img.match(/\sheight="(\d+)"/)?.[1] ?? 333);
        if (src) page.banner = { src, width, height };
      }
      if (heading) page.title = heading;
      page.description = clean(part.match(/<p class="description">([\s\S]*?)<\/p>/)?.[1] ?? "");
    }
  }
  return page;
}

export async function getFaqPage(): Promise<FaqPage | null> {
  "use cache";
  cacheLife("hours");
  const wp = await getWpPage("faq");
  return wp ? parseFaq(wp.html, wp.title) : null;
}
