import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon, FacebookIcon, PinterestIcon, TwitterIcon } from "@/components/icons";
import { type Comment, type Post, postDate } from "@/lib/blog";
import { liveHref, PUBLIC_SITE_URL } from "@/lib/site";

/** Tag pills on the left, Facebook / Twitter / Pinterest share buttons on the right. */
export function TagsAndShare({ post }: { post: Post }) {
  const url = encodeURIComponent(`${PUBLIC_SITE_URL}${post.path}`);
  const text = encodeURIComponent(post.title);
  const shares = [
    { label: "Share on Facebook", href: `https://www.facebook.com/sharer.php?u=${url}`, bg: "bg-[#506ccf]", Icon: FacebookIcon },
    { label: "Share on Twitter", href: `https://twitter.com/share?url=${url}&text=${text}`, bg: "bg-[#97d5f0]", Icon: TwitterIcon },
    { label: "Share on Pinterest", href: `https://pinterest.com/pin/create/button/?url=${url}`, bg: "bg-[#d13b3b]", Icon: PinterestIcon },
  ];
  return (
    <div className="mt-[35px] flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-wrap gap-[5px]">
        {post.tags.map((t) => (
          <Link
            key={t.id}
            href={t.path}
            className="rounded-[10px] border border-[#eee] bg-[#eee] px-[15px] py-[5px] text-base capitalize text-[#444] transition-colors hover:border-coral hover:bg-coral hover:text-white"
          >
            {t.name}
          </Link>
        ))}
      </div>
      <ul className="flex gap-2.5">
        {shares.map(({ label, href, bg, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={`flex h-10 w-10 items-center justify-center rounded-[10px] text-white transition-opacity hover:opacity-80 ${bg}`}
            >
              <Icon className="h-4 w-4" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Prev / Next" links with small thumbnails between the post and the comments. */
export function PrevNext({ prev, next }: { prev: Post | null; next: Post | null }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="More posts" className="my-[30px] grid grid-cols-2 gap-5 border-y border-[#e8e7e7] py-6">
      <div>{prev && <NeighbourLink post={prev} dir="prev" />}</div>
      <div>{next && <NeighbourLink post={next} dir="next" />}</div>
    </nav>
  );
}

function NeighbourLink({ post, dir }: { post: Post; dir: "prev" | "next" }) {
  const isNext = dir === "next";
  return (
    <Link href={post.path} className={`group flex items-start gap-2.5 ${isNext ? "flex-row-reverse text-right" : ""}`}>
      {post.image && (
        <Image src={post.image.thumb} alt="" width={76} height={76} className="hidden h-[76px] w-[76px] shrink-0 rounded-[10px] object-cover sm:block" />
      )}
      <span className="min-w-0">
        <span className={`flex items-center gap-1.5 text-sm font-semibold uppercase text-[#444] ${isNext ? "justify-end" : ""}`}>
          {!isNext && <ChevronLeftIcon className="h-4 w-4" />}
          {isNext ? "Next" : "Prev"}
          {isNext && <ChevronRightIcon className="h-4 w-4" />}
        </span>
        <span className="mt-1 block text-base font-bold leading-[1.3] text-ink transition-colors group-hover:text-coral sm:text-xl">
          {post.title}
        </span>
      </span>
    </Link>
  );
}

/** Approved comments, then the "Leave a reply" form. */
export function Comments({ post, comments }: { post: Post; comments: Comment[] }) {
  return (
    <section id="comments" className="scroll-mt-28">
      {comments.length > 0 && (
        <>
          <h2 className="mb-6 text-[22.4px] font-bold uppercase text-ink">
            {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
          </h2>
          <ol className="mb-10 space-y-6">
            {comments.map((c) => (
              <li key={c.id} className="flex gap-4 border-b border-[#e8e7e7] pb-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mint text-lg font-bold text-teal-dark">
                  {c.author.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{c.author}</p>
                  <p className="text-sm text-[#999]">{postDate.format(new Date(`${c.date}Z`))}</p>
                  <div className="ceg-excerpt mt-2 text-base leading-[26px] text-[#444]" dangerouslySetInnerHTML={{ __html: c.html }} />
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
      {post.commentsOpen && <CommentForm postId={post.id} />}
    </section>
  );
}

/**
 * Same form as the live site. It posts to WordPress (wp-comments-post.php), which saves the comment
 * for approval and returns the visitor to the post there. This app itself never writes to WordPress.
 */
function CommentForm({ postId }: { postId: number }) {
  const field =
    "w-full rounded-[5px] border border-[#e0e0e0] bg-white px-[15px] py-3 text-base leading-6 text-[#444] outline-none placeholder:text-[#999] focus:border-teal";
  return (
    <div className="mt-[30px]">
      <h2 className="mb-[5px] text-[22.4px] font-bold uppercase leading-[26px] text-ink">Leave a Reply</h2>
      <form action={liveHref("/wp-comments-post.php")} method="post" className="text-base text-[#444]">
        <p id="email-notes">Your email address will not be published. Required fields are marked *</p>
        <label className="mt-6 flex items-start gap-1.5 text-sm font-medium">
          <input type="checkbox" name="wp-comment-cookies-consent" value="yes" className="mt-1" />
          Save my name, email, and website in this browser for the next time I comment.
        </label>
        <div className="mt-4 grid gap-[30px] sm:grid-cols-3">
          <input name="author" type="text" required maxLength={245} placeholder="Name" aria-label="Name" className={field} />
          <input name="email" type="email" required maxLength={100} placeholder="Email" aria-label="Email" aria-describedby="email-notes" className={field} />
          <input name="url" type="url" maxLength={200} placeholder="Website" aria-label="Website" className={field} />
        </div>
        <textarea name="comment" required rows={8} maxLength={65525} placeholder="Comment" aria-label="Comment" className={`${field} mt-[30px] h-[218px]`} />
        <input type="hidden" name="comment_post_ID" value={postId} />
        <input type="hidden" name="comment_parent" value="0" />
        <button
          type="submit"
          className="mt-[30px] rounded-[5px] border border-coral bg-coral px-[25px] py-3 text-base font-semibold leading-6 text-white transition-colors hover:border-ink hover:bg-ink"
        >
          Post Comment
        </button>
      </form>
    </div>
  );
}
