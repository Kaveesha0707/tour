// Site-wide settings: menus, contact details and links.

export const WP_SITE_URL = process.env.WP_API_URL ?? "https://ceylonexploreguide.com";
/** The public address of this site (used for share links). Stays ceylonexploreguide.com after launch. */
export const PUBLIC_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ceylonexploreguide.com";

/**
 * Paths that this Next.js app already renders. Links to any other path go to the
 * live WordPress site until we build that page. Add a path here when its page is ready.
 */
const BUILT_PATHS = new Set<string>(["/", "/tours/", "/blog/", "/about-us/", "/contact/", "/privacy-policy/", "/terms-conditions/", "/cancellation-policy/", "/destinations/", "/faq/"]);
/** Path prefixes whose pages are built here (tour pages, tour categories, blog categories and tags, destination guides). */
const BUILT_PREFIXES = ["/product/", "/product-category/", "/category/", "/tag/", "/tour_destination/", "/brw_activity/"];

/** Link for a site path (e.g. "/about-us/"): our page if built, otherwise the live site. */
export function siteHref(path: string): string {
  const bare = path.split(/[?#]/)[0];
  const built = BUILT_PATHS.has(bare) || BUILT_PREFIXES.some((p) => bare.startsWith(p) && bare.length > p.length);
  return built ? path : liveHref(path);
}

/** Always the live WordPress site, e.g. to finish a booking there. */
export function liveHref(path: string): string {
  return new URL(path, WP_SITE_URL).toString();
}

export const SITE_NAME = "Ceylon Explore Guide";
export const LOGO = {
  src: "https://ceylonexploreguide.com/wp-content/uploads/2026/12/ceylon-explore-guide-logo-v2.png",
  width: 1389,
  height: 143,
};

export const CONTACT = {
  phoneDisplay: "+94 76 271 9699",
  phoneHref: "tel:+94762719699",
  email: "contact@ceylonexploreguide.com",
  address: "No 177/2, Pahathgama, Hanwella, Sri Lanka",
  whatsappNumber: "94762719699",
};

export function whatsappHref(message = "Hi Ceylon Explore Guide, I'd like to ask about a tour."): string {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export type MenuLink = { label: string; path: string };
export type MenuItem = MenuLink & { children?: MenuLink[] };

// Same menu as the live site.
export const MAIN_MENU: MenuItem[] = [
  { label: "Home", path: "/" },
  {
    label: "Tours",
    path: "/tours/",
    children: [
      { label: "Day Tours & Activities", path: "/product-category/day-tours-activities/" },
      { label: "Multi Day Tours", path: "/product-category/multi-day-tours/" },
    ],
  },
  {
    label: "Activities",
    path: "",
    children: [
      { label: "Safari & National Parks", path: "/brw_activity/safari-national-parks/" },
      { label: "Snorkeling & Water Sports", path: "/brw_activity/snorkeling-water-sports/" },
      { label: "Whale & Dolphin Watching", path: "/brw_activity/whale-dolphin-watching/" },
      { label: "River & Lagoon Safaris", path: "/brw_activity/river-lagoon-safaris/" },
      { label: "Kayaking & Canoeing", path: "/brw_activity/kayaking-canoeing/" },
      { label: "Wildlife, Nature & Hiking", path: "/brw_activity/wildlife-nature-hiking/" },
      { label: "UNESCO Heritage & Ancient Cities", path: "/brw_activity/unesco-world-heritage-ancient-cities/" },
      { label: "City Sightseeing & Cultural Tours", path: "/brw_activity/city-sightseeing-cultural-tours/" },
      { label: "Cooking Classes & Food Experiences", path: "/brw_activity/cooking-classes-food-experiences/" },
    ],
  },
  { label: "Destinations", path: "/destinations/" },
  { label: "About Us", path: "/about-us/" },
  { label: "Blog", path: "/blog/" },
  { label: "Contact", path: "/contact/" },
];

// Same footer menus as the live site.
export const FOOTER_MENUS: { title: string; links: MenuLink[] }[] = [
  {
    title: "Support",
    links: [
      { label: "Customer Support", path: "/contact/" },
      { label: "Privacy Policy", path: "/privacy-policy/" },
      { label: "Terms & Conditions", path: "/terms-conditions/" },
      { label: "Cancellation Policy", path: "/cancellation-policy/" },
    ],
  },
  {
    title: "About Us",
    links: [
      { label: "Our Story", path: "/about-us/" },
      { label: "Travel Blog & Tips", path: "/blog/" },
      { label: "Working With Us", path: "/contact/" },
      { label: "Be Our Partner", path: "/contact/" },
    ],
  },
];
