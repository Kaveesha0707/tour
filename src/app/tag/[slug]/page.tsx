import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogList from "@/components/blog/BlogList";
import PageBanner from "@/components/tours/PageBanner";
import { getAllPosts, getTerms } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";

// /tag/<slug>/ – posts with this blog tag, same URL as the live site.
export async function generateStaticParams() {
  const terms = await getTerms("tags");
  return terms.map((t) => ({ slug: t.slug }));
}

async function getTerm(slug: string) {
  return (await getTerms("tags")).find((t) => t.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/tag/[slug]">): Promise<Metadata> {
  const term = await getTerm((await params).slug);
  return term ? { title: `${term.name} – ${SITE_NAME}` } : {};
}

export default async function BlogTermPage({ params }: PageProps<"/tag/[slug]">) {
  const term = await getTerm((await params).slug);
  if (!term) notFound();
  const posts = (await getAllPosts()).filter((p) => p.tags.some((t) => t.id === term.id));
  return (
    <main>
      <PageBanner title={term.name} />
      <BlogList posts={posts} />
    </main>
  );
}
