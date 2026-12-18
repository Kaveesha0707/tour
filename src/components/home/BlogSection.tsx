import Image from "next/image";
import Link from "next/link";
import { getLatestPosts } from "@/lib/wordpress";

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });

// "Our Blog" section with the 3 newest posts from WordPress.
export default async function BlogSection() {
  const posts = await getLatestPosts(3);
  if (!posts.length) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-20 sm:px-10">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-script text-2xl text-teal">Our Blog</p>
        <h2 className="mt-4 text-3xl font-bold text-ink sm:text-[42px] sm:leading-tight">Sri Lanka Travel Tips And Advice</h2>
        <p className="mt-5 text-[15px] leading-7 text-[#444]">
          Plan your Sri Lanka trip with practical travel tips and helpful local advice. Find guidance on the best time to visit,
          getting around, what to pack, local customs, safety, and useful things to know before you go—so you can travel with
          confidence and make the most of your stay.
        </p>
      </div>

      <ul className="mt-12 grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id}>
            <article className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_10px_40px_rgba(60,120,255,0.08)]">
              <Link href={post.path} className="relative block aspect-[4/3] bg-mint">
                {post.image && <Image src={post.image.src} alt={post.image.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />}
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="flex flex-wrap justify-between gap-2 text-[13px] text-muted">
                  <span>{post.author}</span>
                  <time dateTime={post.date}>{dateFmt.format(new Date(post.date))}</time>
                </p>
                <h3 className="mt-3 text-xl font-bold leading-snug text-ink">
                  <Link href={post.path} className="hover:text-coral">{post.title}</Link>
                </h3>
                <p className="mt-3 line-clamp-3 text-[15px] leading-7 text-[#444]">{post.excerpt}</p>
                <Link href={post.path} className="mt-auto pt-4 text-[15px] font-semibold text-coral">
                  Read More →
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
