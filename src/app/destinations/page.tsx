import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DestinationsExplorer from "@/components/destinations/DestinationsExplorer";
import { getDestinationsPage } from "@/lib/destinations";
import { SITE_NAME } from "@/lib/site";
import "./destinations.css";

// /destinations/ – text, photos and the 27 destination cards come from the WordPress page
// "destinations", so edits there show up here. Layout and filters match the live page.

export async function generateMetadata(): Promise<Metadata> {
  const page = await getDestinationsPage();
  if (!page) return {};
  return { title: `${page.title} – ${SITE_NAME}`, description: page.description.slice(0, 155) };
}

export default async function DestinationsPage() {
  const page = await getDestinationsPage();
  if (!page) notFound();
  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-[60px] pt-0 sm:px-10">
      <h1 className="mb-4 mt-[5px] text-[32px] font-bold leading-[1.21] text-ink">{page.title}</h1>
      <DestinationsExplorer data={page} />
    </main>
  );
}
