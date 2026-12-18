import Image from "next/image";
import Link from "next/link";
import BlogSidebar from "@/components/blog/BlogSidebar";
import PostMeta from "@/components/blog/PostMeta";
import { getComments, type Post } from "@/lib/blog";

// Post list with the sidebar, used by /blog/, /category/<slug>/ and /tag/<slug>/ (same layout as the live site).
export default async function BlogList({ posts }: { posts: Post[] }) {
  const counts = await Promise.all(posts.map((p) => getComments(p.id).then((c) => c.length)));
  return (
    <BlogLayout>
      {posts.length === 0 ? (
        <p className="text-base text-[#444]">No posts found.</p>
      ) : (
        posts.map((post, i) => (
          <article key={post.id} className="mb-[70px]">
            {post.image && (
              <Link href={post.path} className="mb-[30px] block overflow-hidden rounded-[10px]">
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  width={post.image.width}
                  height={post.image.height}
                  sizes="(min-width: 1280px) 834px, (min-width: 1024px) 65vw, 100vw"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                  preload={i === 0}
                />
              </Link>
            )}
            <h2 className="mb-5 text-[32px] font-bold leading-[1.3] tracking-[-1px] text-ink">
              <Link href={post.path} className="hover:text-coral">
                {post.title}
              </Link>
            </h2>
            <PostMeta post={post} comments={counts[i]} className="mb-[25px]" />
            <div className="ceg-excerpt text-base leading-[26px] text-[#444]" dangerouslySetInnerHTML={{ __html: post.excerptHtml }} />
            <Link
              href={post.path}
              className="mt-7 inline-block rounded-[10px] bg-coral px-[25px] py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-ink"
            >
              Read more
            </Link>
          </article>
        ))
      )}
    </BlogLayout>
  );
}

/** Main column + sidebar. On phones the sidebar drops below the posts. */
export function BlogLayout({ children, top = "pt-20 lg:pt-[110px]" }: { children: React.ReactNode; top?: string }) {
  return (
    <div className={`mx-auto grid w-full max-w-[1280px] gap-x-[60px] px-5 pb-10 sm:px-10 lg:grid-cols-[minmax(0,1fr)_306px] ${top}`}>
      <div className="min-w-0">{children}</div>
      <div className="mb-[60px]">
        <BlogSidebar />
      </div>
    </div>
  );
}
