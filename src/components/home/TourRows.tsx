import TourCard from "@/components/TourCard";
import TourRow, { type RowTab } from "@/components/home/TourRow";
import { DESTINATION_NAMES, TOUR_DESTINATIONS } from "@/lib/home-data";
import { siteHref } from "@/lib/site";
import { getTours, type Tour } from "@/lib/woocommerce";

const popular = (a: Tour, b: Tour) => b.reviewCount - a.reviewCount || b.rating - a.rating;
const cards = (list: Tour[], preloadFirst = false) => list.map((t, i) => <TourCard key={t.id} tour={t} priority={preloadFirst && i === 0} />);

// The three tour rows of the live home page: activities, day trips (with destination tabs) and multi-day tours.
export default async function TourRows() {
  const tours = await getTours();
  const activities = tours.filter((t) => t.kind === "activity").sort(popular);
  const dayTrips = tours.filter((t) => t.kind === "day").sort(popular);
  const multiDay = tours.filter((t) => t.kind === "multi").sort((a, b) => a.price - b.price);
  const dayTours = siteHref("/product-category/day-tours-activities/");

  // Destination tabs: places visited by at least 2 tours, most tours first (max 8), like the live site.
  const count = new Map<number, number>();
  for (const t of tours) for (const d of TOUR_DESTINATIONS[t.id] ?? []) count.set(d, (count.get(d) ?? 0) + 1);
  const destinationTabs: RowTab[] = [...count.entries()]
    .filter(([d, n]) => n >= 2 && DESTINATION_NAMES[d] && DESTINATION_NAMES[d] !== "Colombo")
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([d]) => {
      const name = DESTINATION_NAMES[d];
      const list = tours
        .filter((t) => (TOUR_DESTINATIONS[t.id] ?? []).includes(d))
        .sort((a, b) => Number(a.kind === "multi") - Number(b.kind === "multi") || a.price - b.price);
      return {
        label: name,
        title: `Tours & activities in ${name}`,
        subtitle: `${list.length} experiences that visit ${name}`,
        seeAllHref: siteHref(`/tours/?ovabrw_destination=${d}`),
        cards: cards(list),
      };
    });

  return (
    <div className="pb-4">
      <TourRow
        id="activities"
        tabs={[{ label: "", title: "Popular activities & experiences", subtitle: "Safaris, whale watching, boat rides and more", seeAllHref: dayTours, cards: cards(activities, true) }]}
      />
      <TourRow
        id="day-trips"
        tabs={[
          { label: "From Colombo", title: "Day trips from Colombo", subtitle: "Private tours with hotel pick-up and drop-off", seeAllHref: dayTours, cards: cards(dayTrips) },
          ...destinationTabs,
        ]}
      />
      <TourRow
        id="multi-day"
        tabs={[{ label: "", title: "Multi-day tours", subtitle: "See the best of Sri Lanka with a private driver", seeAllHref: siteHref("/product-category/multi-day-tours/"), cards: cards(multiDay) }]}
      />
    </div>
  );
}
