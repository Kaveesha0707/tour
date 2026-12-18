// "Everything you need. One beautiful journey." – vehicle and guide hire on the home page.
// Same items, prices and texts as the live site's home page section (#rentals).
// Requests go to WhatsApp; nothing is booked or paid on the website.

import { LKR_RATE } from "@/lib/currency";

export type HireCategory = "car" | "van" | "tuk" | "guide";

export type HireItem = {
  id: string;
  cat: HireCategory;
  name: string;
  model: string;
  /** Max passengers (or group size for the guide). */
  pax: number;
  bags: number;
  /** Price per day in LKR (null = "Get a free quote"). */
  lkr: number | null;
  /** Price per extra km in LKR. */
  xkm?: number;
  icon: string;
  tag: string;
  /** Background photo of the item's form (in WordPress uploads). */
  bg: string;
  description: string;
  highlights: string[];
  note?: string;
  /** Picture per option (tuk tuk: with driver / self-drive), or one picture. */
  images: { label: string; src: string; width: number; height: number }[];
  riders?: boolean;
  guide?: boolean;
};

const UP = "https://ceylonexploreguide.com/wp-content/uploads/2026/12/";

/** Kilometres included per day for cars and vans. */
export const KM_PER_DAY = 180;

export const HIRE_CATEGORIES: [HireCategory | "all", string][] = [
  ["all", "All"],
  ["car", "Cars"],
  ["van", "Vans"],
  ["tuk", "Tuk tuk & scooter"],
  ["guide", "Tour guide"],
];

/** Our guides speak English (see the FAQ). The live form also lists 8 other languages – removed on purpose. */
export const GUIDE_LANGUAGE = "English";

const one = (src: string, width: number, height: number) => [{ label: "", src: UP + src, width, height }];

export const HIRE_ITEMS: HireItem[] = [
  {
    id: "light", cat: "car", name: "Light car", model: "Suzuki Wagon R or similar", pax: 3, bags: 2, lkr: 16000, xkm: 130, icon: "🚗",
    tag: "With driver · per day", bg: UP + "colombo-galle-face-green-sunset-1024x683.jpg",
    description: "An easy, economical car for couples and solo travellers – perfect for city tours and short trips.",
    highlights: ["Air-conditioned", "Driver included", "Ideal for city tours & short trips"],
    images: one("ceg-rental-white-kei-hatchback-with-friendly-driver.webp", 1000, 662),
  },
  {
    id: "sedan", cat: "car", name: "Sedan car", model: "Toyota Prius (3rd gen) or similar", pax: 4, bags: 3, lkr: 18000, xkm: 150, icon: "🚘",
    tag: "With driver · per day", bg: UP + "kandy-lake-1024x683.jpg",
    description: "Quiet and comfortable hybrid sedan – the classic choice for round tours around the island.",
    highlights: ["Air-conditioned hybrid", "Driver included", "Comfortable for long drives"],
    images: one("ceg-rental-white-hybrid-sedan-with-smiling-driver-2.webp", 1000, 600),
  },
  {
    id: "suv", cat: "car", name: "Premium car / SUV", model: "Honda Vezel or similar", pax: 4, bags: 3, lkr: 23000, xkm: 180, icon: "🚙",
    tag: "With driver · per day", bg: UP + "nuwara-eliya-tea-plantation-1024x683.jpg",
    description: "Extra comfort, space and ground clearance – great for the hill country and national parks.",
    highlights: ["Premium comfort", "Driver included", "Higher seating for scenic roads"],
    images: one("ceg-rental-dark-blue-suv-with-smiling-driver-5.webp", 1000, 599),
  },
  {
    id: "minivan", cat: "van", name: "Mini van", model: "Suzuki Every or similar", pax: 4, bags: 4, lkr: 19000, xkm: 150, icon: "🚐",
    tag: "With driver · per day", bg: UP + "sigiriya-view-from-pidurangala-1024x640.jpg",
    description: "Compact van with more room for luggage – a smart pick for small families.",
    highlights: ["Air-conditioned", "Driver included", "Extra luggage space"],
    images: one("ceg-rental-white-mini-van-with-friendly-driver-1.webp", 1000, 706),
  },
  {
    id: "van", cat: "van", name: "Large van", model: "Toyota KDH flat roof", pax: 8, bags: 6, lkr: 26000, xkm: 200, icon: "🚐",
    tag: "With driver · per day", bg: UP + "nine-arch-bridge-ella-1024x683.jpg",
    description: "Spacious, air-conditioned van for families and groups travelling together.",
    highlights: ["Air-conditioned", "Driver included", "Room for groups & luggage"],
    images: one("ceg-rental-white-hiace-van-with-sri-lankan-driver-4.webp", 1000, 587),
  },
  {
    id: "xlvan", cat: "van", name: "Extra large van", model: "Toyota KDH high roof", pax: 12, bags: 10, lkr: 29000, xkm: 200, icon: "🚌",
    tag: "With driver · per day", bg: UP + "horton-plains-national-park-1024x665.jpg",
    description: "Our biggest van with standing headroom – made for larger groups and lots of bags.",
    highlights: ["High roof, extra headroom", "Driver included", "Best for big groups"],
    images: one("ceg-rental-white-high-roof-hiace-with-driver-6.webp", 1000, 635),
  },
  {
    id: "tuk", cat: "tuk", name: "Tuk tuk", model: "Bajaj three-wheeler", pax: 3, bags: 2, lkr: null, icon: "🛺",
    tag: "With driver or self-drive", bg: UP + "unawatuna-beach-1024x699.jpg",
    description: "The most fun way to explore Sri Lanka – book with a local driver or drive it yourself.",
    highlights: ["Local driver or self-drive", "Great for towns & beaches", "A true Sri Lankan experience"],
    note: "Self-drive needs a valid driving licence.",
    images: [
      { label: "With driver", src: UP + "ceg-rental-green-tuk-tuk-with-smiling-driver-7.webp", width: 1000, height: 905 },
      { label: "Self-drive", src: UP + "ceg-rental-isolated-green-three-wheeled-tuk-tuk.webp", width: 1000, height: 885 },
    ],
  },
  {
    id: "scooter", cat: "tuk", name: "Scooter", model: "Honda Dio or similar", pax: 2, bags: 0, lkr: null, icon: "🛵", riders: true,
    tag: "With driver or self-ride", bg: UP + "mirissa-beach-1024x768.jpg",
    description: "Easy automatic scooter to hop between beaches, cafés and viewpoints at your own pace.",
    highlights: ["With a local rider or self-ride", "Automatic – easy to ride", "Perfect for beach towns"],
    note: "Self-ride needs a valid driving licence.",
    images: [
      { label: "With driver", src: UP + "ceg-rental-red-scooter-and-smiling-attendants-3.webp", width: 1000, height: 978 },
      { label: "Self-ride", src: UP + "ceg-rental-studio-lit-red-scooter-isolated.webp", width: 930, height: 991 },
    ],
  },
  {
    id: "guide", cat: "guide", name: "Tour guide", model: "Friendly local expert", pax: 15, bags: 0, lkr: null, icon: "🧭", guide: true,
    tag: "Local expert · per day", bg: UP + "temple-of-the-tooth-kandy-1024x564.jpg",
    description: "Discover the stories behind temples, ancient cities and local life with a guide who knows them best.",
    highlights: ["English-speaking", "Culture, history & nature", "Join you by car, van or on foot"],
    images: one("ceg-rental-sri-lankan-guide-with-scenic-guidebook.webp", 907, 1525),
  },
];

/** USD price per day, rounded up like the live site (LKR ÷ 330). */
export const dayUsd = (it: HireItem) => (it.lkr ? Math.ceil(it.lkr / LKR_RATE) : 0);
/** USD per extra km, rounded up to the cent. */
export const extraKmUsd = (it: HireItem) => (it.xkm ? Math.ceil((it.xkm / LKR_RATE) * 100) / 100 : 0);

export function hireSpecs(it: HireItem): string[] {
  const a = [it.guide ? `👥 Up to ${it.pax} guests` : `👤 ${it.pax}${it.riders ? " riders" : " passengers"}`];
  if (it.bags) a.push(`🧳 ${it.bags} bags`);
  if (!it.guide && it.cat !== "tuk") a.push("❄️ A/C");
  if (it.guide) a.push("🗣️ English");
  if (it.riders) a.push("⛑️ Helmets");
  return a;
}
