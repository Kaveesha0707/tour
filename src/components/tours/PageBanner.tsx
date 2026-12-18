import Image from "next/image";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";

// Dark photo banner with the page title and breadcrumb, like the live list pages.
const BANNER = "https://ceylonexploreguide.com/wp-content/uploads/2022/07/WhatsApp-Image-2026-11-13-at-09.36.21.jpeg";

/** `trail` = extra breadcrumb steps between Home and the title, e.g. ["Activity"]. */
export default function PageBanner({ title, trail = [] }: { title: string; trail?: string[] }) {
  return (
    <section className="relative flex h-[220px] items-center justify-center overflow-hidden bg-[#1a1a3d] sm:h-[300px]">
      <Image src={BANNER} alt="" fill sizes="100vw" className="object-cover" preload />
      <div className="absolute inset-0 bg-[#101010] opacity-50" />
      <div className="relative px-4 text-center text-white">
        <h1 className="text-[40px] font-bold capitalize leading-tight sm:text-[64px]">{title}</h1>
        <nav aria-label="Breadcrumb" className="mt-3 flex items-center justify-center gap-2 text-base font-semibold">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          {trail.map((step) => (
            <span key={step} className="contents">
              <ChevronRightIcon className="h-3.5 w-3.5 opacity-70" />
              <span>{step}</span>
            </span>
          ))}
          <ChevronRightIcon className="h-3.5 w-3.5 opacity-70" />
          <span>{title}</span>
        </nav>
      </div>
    </section>
  );
}
