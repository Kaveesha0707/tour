import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogLayout } from "@/components/blog/BlogList";
import PostMeta from "@/components/blog/PostMeta";
import { Comments, PrevNext, TagsAndShare } from "@/components/blog/PostParts";
import { ChevronRightIcon } from "@/components/icons";
import { getAllPosts, getComments, getNeighbours, getPost } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";

// Blog post at the same address as the live site, e.g. /sigiriya-rock-fortress-guide/.
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} – ${SITE_NAME}`,
    description: post.summary,
    openGraph: { type: "article", images: post.image ? [post.image.src] : undefined },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const [comments, { prev, next }] = await Promise.all([getComments(post.id), getNeighbours(post.slug)]);
  const category = post.categories[0];

  return (
    <main>
      <nav aria-label="Breadcrumb" className="bg-mint">
        <ol className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-2 px-5 py-[25px] text-base leading-[26px] text-[#444] sm:px-10">
          <li>
            <Link href="/" className="hover:text-coral">
              Home
            </Link>
          </li>
          {category && (
            <>
              <li aria-hidden="true">
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link href={category.path} className="hover:text-coral">
                  {category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </li>
          <li aria-current="page">{post.title}</li>
        </ol>
      </nav>

      <BlogLayout top="pt-20">
        <article>
          <h1 className="mb-5 text-[42px] font-bold leading-[1.3] tracking-[-1px] text-ink">{post.title}</h1>
          {post.image && (
            <Image
              src={post.image.src}
              alt={post.image.alt}
              width={post.image.width}
              height={post.image.height}
              sizes="(min-width: 1280px) 834px, (min-width: 1024px) 65vw, 100vw"
              className="aspect-[4/3] w-full rounded-[10px] object-cover"
              preload
            />
          )}
          <PostMeta post={post} comments={comments.length} className="mb-[25px] mt-7" />
          <div className="ceg-post" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
          <TagsAndShare post={post} />
        </article>
        <PrevNext prev={prev} next={next} />
        <Comments post={post} comments={comments} />
      </BlogLayout>
    </main>
  );
}
