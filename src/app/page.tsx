import AirportTaxi from "@/components/home/AirportTaxi";
import BestPlaces from "@/components/home/BestPlaces";
import BlogSection from "@/components/home/BlogSection";
import FeatureBand from "@/components/home/FeatureBand";
import Hero from "@/components/home/Hero";
import Testimonials from "@/components/home/Testimonials";
import TourRows from "@/components/home/TourRows";
import VehicleHire from "@/components/home/VehicleHire";
import { BEST_PLACES, TESTIMONIALS } from "@/lib/home-data";
import { siteHref } from "@/lib/site";

// Home page, built to match the live site's home page section by section.
export default function Home() {
  return (
    <main>
      <Hero />
      <TourRows />
      <VehicleHire />
      <AirportTaxi />
      <BestPlaces places={BEST_PLACES.map((p) => ({ ...p, href: siteHref(p.path) }))} allHref={siteHref("/destinations/")} />
      <Testimonials items={TESTIMONIALS} />
      <FeatureBand />
      <BlogSection />
    </main>
  );
}
