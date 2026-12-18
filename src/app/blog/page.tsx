import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import PageBanner from "@/components/tours/PageBanner";
import { getAllPosts } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Blog – ${SITE_NAME}`,
  description: "Sri Lanka travel tips and guides: getting around, beaches, train rides, food and UNESCO sites.",
};

// /blog/ – all posts, newest first.
export default async function BlogPage() {
  const posts = await getAllPosts();
  return (
    <main>
      <PageBanner title="Blog" />
      <BlogList posts={posts} />
    </main>
  );
}
