import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryBrowser from "@/components/tours/CategoryBrowser";
import PageBanner from "@/components/tours/PageBanner";
import { SITE_NAME } from "@/lib/site";
import { getListTours, getTourCategories } from "@/lib/tours";

// /product-category/day-tours-activities/ and /product-category/multi-day-tours/

export async function generateStaticParams() {
  return (await getTourCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product-category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = (await getTourCategories()).find((c) => c.slug === slug);
  return cat ? { title: `${cat.name} – ${SITE_NAME}`, description: cat.description } : {};
}

export default async function CategoryPage({ params }: PageProps<"/product-category/[slug]">) {
  const { slug } = await params;
  const cat = (await getTourCategories()).find((c) => c.slug === slug);
  if (!cat) notFound();
  const tours = (await getListTours()).filter((t) => t.category === cat.slug);
  return (
    <main>
      <PageBanner title={cat.name} />
      <CategoryBrowser tours={tours} description={cat.description} />
    </main>
  );
}
