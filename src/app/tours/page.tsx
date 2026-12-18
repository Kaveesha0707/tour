import type { Metadata } from "next";
import { Suspense } from "react";
import PageBanner from "@/components/tours/PageBanner";
import ToursBrowser, { ToursBrowserFallback } from "@/components/tours/ToursBrowser";
import { SITE_NAME } from "@/lib/site";
import { getListTours, searchDestinations } from "@/lib/tours";

export const metadata: Metadata = {
  title: `Tours – ${SITE_NAME}`,
  description: "Private tours, safaris and day trips across Sri Lanka. Search by destination, date and group size.",
};

// /tours/ – all tours with search, filters and sorting (same URL and search parameters as the live site).
export default async function ToursPage() {
  const tours = await getListTours();
  const destinations = searchDestinations();
  return (
    <main>
      <PageBanner title="Tours" />
      {/* The search parameters are only known in the browser; until then show all tours. */}
      <Suspense fallback={<ToursBrowserFallback tours={tours} destinations={destinations} />}>
        <ToursBrowser tours={tours} destinations={destinations} />
      </Suspense>
    </main>
  );
}
