import Link from "next/link";
import { CalendarIcon, CommentIcon, FolderIcon } from "@/components/icons";
import { type Post, postDate } from "@/lib/blog";

// "December 1, 2026 · UNESCO World Heritage Sites · 0 Comments" line under a post title.
export default function PostMeta({ post, comments, className = "" }: { post: Post; comments: number; className?: string }) {
  const category = post.categories[0];
  return (
    <ul className={`flex flex-wrap gap-x-[22px] text-base leading-[26px] text-[#999] ${className}`}>
      <li className="flex items-center gap-[5px]">
        <CalendarIcon className="h-[14px] w-[14px] text-coral" />
        <time dateTime={post.date}>{postDate.format(new Date(`${post.date}Z`))}</time>
      </li>
      {category && (
        <li className="flex items-center gap-[5px]">
          <FolderIcon className="h-[14px] w-[14px] text-coral" />
          <Link href={category.path} className="hover:text-coral">
            {category.name}
          </Link>
        </li>
      )}
      <li className="flex items-center gap-[5px]">
        <CommentIcon className="h-[14px] w-[14px] text-coral" />
        <a href={`${post.path}#comments`} className="hover:text-coral">
          {comments} {comments === 1 ? "Comment" : "Comments"}
        </a>
      </li>
    </ul>
  );
}
