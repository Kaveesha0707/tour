import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogList from "@/components/blog/BlogList";
import PageBanner from "@/components/tours/PageBanner";
import { getAllPosts, getTerms } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";

// /category/<slug>/ – posts with this blog category, same URL as the live site.
export async function generateStaticParams() {
  const terms = await getTerms("categories");
  return terms.map((t) => ({ slug: t.slug }));
}

async function getTerm(slug: string) {
  return (await getTerms("categories")).find((t) => t.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const term = await getTerm((await params).slug);
  return term ? { title: `${term.name} – ${SITE_NAME}` } : {};
}

export default async function BlogTermPage({ params }: PageProps<"/category/[slug]">) {
  const term = await getTerm((await params).slug);
  if (!term) notFound();
  const posts = (await getAllPosts()).filter((p) => p.categories.some((t) => t.id === term.id));
  return (
    <main>
      <PageBanner title={term.name} />
      <BlogList posts={posts} />
    </main>
  );
}
