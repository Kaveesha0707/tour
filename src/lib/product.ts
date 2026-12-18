import { cacheLife } from "next/cache";
import { toPlainText } from "@/lib/text";
import { getStoreProducts, toTour, type Tour } from "@/lib/woocommerce";
import { wpFetch } from "@/lib/wp-fetch";

// Everything the tour page needs about one product.
//
// The Store API gives us the name, photos, prices and description. Some parts of the
// page (feature chips, included/excluded, itinerary, FAQ, booking options) are only
// stored by the ova-brw booking plugin, so for now we read them from the live product
// page (a normal read-only GET, cached for an hour). When the planned `ceg/v1` endpoints
// exist, replace `readLivePage` with a call to them.

const WP_API_URL = process.env.WP_API_URL ?? "https://ceylonexploreguide.com";

export type Feature = { icon: string; title: string; text: string };
export type PlanStep = { label: string; title: string; html: string };
export type Faq = { question: string; html: string };
export type GuestPrices = { adult: number; child: number; baby: number };
export type ServiceOption = { id: string; label: string; prices: GuestPrices };
export type ServiceGroup = { label: string; options: ServiceOption[] };
export type DiscountRow = { min: number; max: number } & GuestPrices;

export type BookingOptions = {
  guestPrices: GuestPrices;
  maxGuests: { total: number | null; adults: number; children: number; babies: number };
  services: ServiceGroup[];
  discounts: DiscountRow[];
  /** Deposit percentage when "Pay 50% now" is offered, else null. */
  depositPercent: number | null;
};

export type ProductPage = {
  tour: Tour;
  descriptionHtml: string;
  images: { src: string; alt: string }[];
  features: Feature[];
  included: string[];
  excluded: string[];
  plan: PlanStep[];
  faq: Faq[];
  booking: BookingOptions;
  related: Tour[];
};

export async function getProductSlugs(): Promise<string[]> {
  return (await getStoreProducts()).map((p) => p.slug);
}

export async function getProductPage(slug: string): Promise<ProductPage | null> {
  const products = await getStoreProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;

  const tour = toTour(product);
  const live = await readLivePage(slug);
  const byId = new Map(products.map((p) => [p.id, p]));
  const related = live.relatedIds
    .map((id) => byId.get(id))
    .filter((p) => p !== undefined)
    .map(toTour);

  return {
    tour,
    descriptionHtml: product.description,
    images: product.images.map((i) => ({ src: i.src, alt: toPlainText(i.alt || i.name || product.name) })),
    features: live.features,
    included: live.included,
    excluded: live.excluded,
    plan: live.plan,
    faq: live.faq,
    booking: { ...live.booking, guestPrices: live.booking.guestPrices ?? { adult: tour.price, child: 0, baby: 0 } },
    related,
  };
}

// ---------------------------------------------------------------------------
// Reading the live product page (read-only)

type LiveData = {
  features: Feature[];
  included: string[];
  excluded: string[];
  plan: PlanStep[];
  faq: Faq[];
  booking: Omit<BookingOptions, "guestPrices"> & { guestPrices: GuestPrices | null };
  relatedIds: number[];
};

const EMPTY: LiveData = {
  features: [],
  included: [],
  excluded: [],
  plan: [],
  faq: [],
  booking: {
    guestPrices: null,
    maxGuests: { total: null, adults: 15, children: 10, babies: 5 },
    services: [],
    discounts: [],
    depositPercent: null,
  },
  relatedIds: [],
};

async function readLivePage(slug: string): Promise<LiveData> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await wpFetch(`${WP_API_URL}/product/${encodeURIComponent(slug)}/`, {
      headers: { Accept: "text/html" },
    });
    if (!res.ok) return EMPTY;
    return parseLivePage(await res.text());
  } catch {
    return EMPTY;
  }
}

/** The part of `html` from the first `start` marker up to `end` (or a max length). */
function section(html: string, start: string, end?: string, max = 60000): string {
  const i = html.indexOf(start);
  if (i < 0) return "";
  const j = end ? html.indexOf(end, i + start.length) : -1;
  return html.slice(i, j > i ? j : i + max);
}

function all(re: RegExp, text: string): RegExpExecArray[] {
  return [...text.matchAll(re)];
}

function money(html: string): number {
  const m = toPlainText(html).replace(/[^\d.,]/g, " ").match(/([\d,]+(?:\.\d+)?)/);
  return m ? Number(m[1].replace(/,/g, "")) : 0;
}

/** Remove the plugin's wrapper whitespace and keep only simple inline HTML. */
function cleanHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\s(on\w+|style|class|id)="[^"]*"/gi, "")
    .trim();
}

export function parseLivePage(html: string): LiveData {
  const features = all(
    /<i[^>]*class="icomoon icomoon-([\w-]+)"[^>]*><\/i>\s*<div class="title-desc">\s*<h6 class="title">([\s\S]*?)<\/h6>\s*<p class="desc">([\s\S]*?)<\/p>/g,
    section(html, 'class="ova-features-product', 'class="single-product-summary"', 8000),
  ).map((m) => ({ icon: m[1], title: toPlainText(m[2]), text: toPlainText(m[3]) }));

  const incl = section(html, 'class="tour-included-excluded-content', "</div>", 10000);
  const included = all(/<li class="item-tour-included">([\s\S]*?)<\/li>/g, incl).map((m) => toPlainText(m[1]));
  const excluded = all(/<li class="item-tour-excluded">([\s\S]*?)<\/li>/g, incl).map((m) => toPlainText(m[1]));

  // Each item has a label ("Day 1", "5 Hour"), a title and – not always – a description.
  const plan = section(html, 'class="tour-plan-content"', "</section>", 40000)
    .split('class="item-tour-plan')
    .slice(1)
    .flatMap((item) => {
      const day = item.match(/<span class="tour-plan-day">([\s\S]*?)<\/span>/);
      const label = item.match(/<span class="tour-plan-label">([\s\S]*?)<\/span>/);
      if (!day && !label) return [];
      const desc = item.match(/<div class="tour-plan-description">([\s\S]*?)<\/div>\s*<\/div>/);
      return [{ label: toPlainText(day?.[1] ?? ""), title: toPlainText(label?.[1] ?? ""), html: desc ? cleanHtml(desc[1]) : "" }];
    });

  const faq = all(
    /<div class="faq-question">([\s\S]*?)<\/div>[\s\S]*?<div class="faq-answer">([\s\S]*?)<\/div>\s*<\/div>/g,
    section(html, 'class="tour-faq-content"', "</section>", 40000),
  ).map((m) => ({ question: toPlainText(m[1]), html: cleanHtml(m[2]) }));

  // Booking form only (the page also has a "request form" with the same fields).
  const form = section(html, 'id="booking-form"', 'id="request-form"', 200000);

  const price = (cls: string) => {
    const m = form.match(new RegExp(`class="guests-price ${cls}">([\\s\\S]*?)</span>\\s*</span>`));
    return m ? money(m[1].replace(/<[^>]+>/g, "")) : null;
  };
  const adult = price("adults-price");
  const guestPrices = adult === null ? null : { adult, child: price("childrens-price") ?? 0, baby: price("babies-price") ?? 0 };

  const max = (name: string, fallback: number) => {
    const m = form.match(new RegExp(`name="${name}"[^>]*max="(\\d+)"`));
    return m ? Number(m[1]) : fallback;
  };
  const totalMatch = form.match(/name="ovabrw_max_total_guest"\s+value="(\d*)"/);

  // Per-person prices for each service option, from the little guest pickers.
  const optionPrices = new Map<string, GuestPrices>();
  for (const m of all(/data-option="([^"]+)"([\s\S]*?)(?=data-option="|<select|<\/form>)/g, form)) {
    const amounts = all(/Symbol">[^<]*<\/span>([\d,.]+)/g, m[2]).map((a) => Number(a[1].replace(/,/g, "")));
    if (amounts.length) optionPrices.set(m[1], { adult: amounts[0] ?? 0, child: amounts[1] ?? 0, baby: amounts[2] ?? 0 });
  }
  const services: ServiceGroup[] = all(/<select[^>]*name="ovabrw_service\[\]"[^>]*>([\s\S]*?)<\/select>/g, form).map((m) => {
    const opts = all(/<option value="([^"]*)"[^>]*>([\s\S]*?)<\/option>/g, m[1]);
    const first = opts.find((o) => o[1] === "");
    return {
      label: first ? toPlainText(first[2]).replace(/^Select\s+/i, "") : "Options",
      options: opts
        .filter((o) => o[1] !== "")
        .map((o) => ({
          id: o[1],
          label: toPlainText(o[2]),
          prices: optionPrices.get(o[1]) ?? { adult: 0, child: 0, baby: 0 },
        })),
    };
  });

  const discounts: DiscountRow[] = all(
    /<td class="bold">\s*(\d+)\s*-\s*(\d+)\s*<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g,
    section(html, 'class="gb-discount"', "</table>", 20000),
  ).map((m) => ({
    min: Number(m[1]),
    max: Number(m[2]),
    adult: money(m[3].replace(/<[^>]+>/g, "")),
    child: money(m[4].replace(/<[^>]+>/g, "")),
    baby: money(m[5].replace(/<[^>]+>/g, "")),
  }));

  const dep = form.match(/Deposit Option[\s\S]{0,400}?(\d+)%/);

  const relatedIds = all(
    /ova-product product type-product post-(\d+)/g,
    section(html, "elementor-ralated", "</section>", 200000),
  ).map((m) => Number(m[1]));

  return {
    features,
    included,
    excluded,
    plan,
    faq,
    booking: {
      guestPrices,
      maxGuests: {
        total: totalMatch && totalMatch[1] ? Number(totalMatch[1]) : null,
        adults: max("ovabrw_adults", 15),
        children: max("ovabrw_childrens", 10),
        babies: max("ovabrw_babies", 5),
      },
      services,
      discounts,
      depositPercent: dep ? Number(dep[1]) : null,
    },
    relatedIds: [...new Set(relatedIds)],
  };
}

