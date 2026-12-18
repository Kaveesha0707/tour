import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryBrowser from "@/components/tours/CategoryBrowser";
import PageBanner from "@/components/tours/PageBanner";
import { getActivities, getActivity, getActivityTours } from "@/lib/activities";
import { SITE_NAME } from "@/lib/site";

// /brw_activity/safari-national-parks/ etc. – the pages in the "Activities" menu.

export function generateStaticParams() {
  return getActivities().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/brw_activity/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const activity = getActivity(slug);
  if (!activity) return {};
  return {
    title: `${activity.name} – ${SITE_NAME}`,
    description: `${activity.name} in Sri Lanka: tours and day trips you can book online with ${SITE_NAME}.`,
  };
}

export default async function ActivityPage({ params }: PageProps<"/brw_activity/[slug]">) {
  const { slug } = await params;
  const activity = getActivity(slug);
  if (!activity) notFound();
  const tours = await getActivityTours(slug);
  return (
    <main>
      <PageBanner title={activity.name} trail={["Activity"]} />
      <CategoryBrowser tours={tours} description="" />
    </main>
  );
}
