import HeroMap from "@/components/home/HeroMap";
import HeroSearch from "@/components/home/HeroSearch";
import { HERO_MAP_SVG } from "@/components/home/heroMapSvg";
import { SEARCH_ACTIVITIES, SEARCH_DESTINATIONS } from "@/lib/home-data";
import { siteHref, WP_SITE_URL } from "@/lib/site";
import "./hero.css";

export default function Hero() {
  // Destination pins link to the WordPress destination pages until we build them here.
  const svg = HERO_MAP_SVG.replaceAll('href="/tour_destination/', `href="${siteHref("/tour_destination/")}`);

  return (
    <section className="ceg-hero-section relative overflow-hidden">
      <div className="lg:contents">
        <div className="relative z-[2] mx-auto max-w-[1280px] px-4 pb-6 pt-10 sm:px-10 lg:pb-10 lg:pt-16">
          <div className="max-w-[560px]">
            <p className="font-script text-2xl text-teal sm:text-[30px]">Travel is life’s greatest investment</p>
            <h1 className="mt-3 text-[40px] font-bold leading-[1.15] text-ink sm:text-6xl lg:text-[72px] lg:leading-[1.2]">
              Discover the Beauty of Sri Lanka
            </h1>
            <p className="mt-5 text-lg text-[#444] sm:text-xl">Unforgettable Experiences. Guaranteed Great Prices.</p>
          </div>
        </div>
      </div>

      <div className="relative z-[3] px-4 sm:px-10 lg:absolute lg:inset-x-0 lg:bottom-12">
        <HeroSearch
          destinations={SEARCH_DESTINATIONS.map(([id, name]) => ({ id, name }))}
          activities={SEARCH_ACTIVITIES.map(([label, path, emoji]) => ({ label, href: siteHref(path), emoji }))}
          toursUrl={siteHref("/tours/")}
          productSearchUrl={`${WP_SITE_URL}/`}
        />
      </div>

      <HeroMap svg={svg} />
    </section>
  );
}
