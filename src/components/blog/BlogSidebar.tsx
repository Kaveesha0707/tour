import Link from "next/link";
import { FolderIcon, SearchIcon } from "@/components/icons";
import { getTerms } from "@/lib/blog";
import { liveHref } from "@/lib/site";

// Right-hand column of the blog pages: search, blog categories and popular tags (same as the live site).
export default async function BlogSidebar() {
  const [categories, tags] = await Promise.all([getTerms("categories"), getTerms("tags")]);
  return (
    <aside className="space-y-6" aria-label="Blog sidebar">
      {/* Search runs on the WordPress site for now (it also searches tours and pages). */}
      <form role="search" method="get" action={liveHref("/")} className="relative rounded-[10px] border border-[#e6e6e6] bg-white">
        <label htmlFor="blog-search" className="sr-only">
          Search for:
        </label>
        <input
          id="blog-search"
          type="search"
          name="s"
          placeholder="Search …"
          className="h-[50px] w-full rounded-[10px] bg-transparent py-3 pl-[17px] pr-12 text-base text-[#444] outline-none placeholder:text-[#999] focus:ring-2 focus:ring-teal/40"
        />
        <button type="submit" aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#999] hover:text-coral">
          <SearchIcon className="h-6 w-6" />
        </button>
      </form>

      {categories.length > 0 && (
        <Widget title="Blog Categories">
          <ul className="px-5 pb-4">
            {categories.map((c) => (
              <li key={c.id} className="flex items-start justify-between gap-3 py-2 text-base leading-[30px] text-[#444]">
                <Link href={c.path} className="flex min-w-0 items-center gap-2 hover:text-coral">
                  <FolderIcon className="h-4 w-4 shrink-0 text-[#999]" />
                  {c.name}
                </Link>
                <span className="shrink-0 self-end">({c.count})</span>
              </li>
            ))}
          </ul>
        </Widget>
      )}

      {tags.length > 0 && (
        <Widget title="Popular Tags">
          <div className="flex flex-wrap gap-x-2.5 px-5 pb-[25px]">
            {tags.map((t) => (
              <Link
                key={t.id}
                href={t.path}
                className="mb-2.5 rounded-[10px] border border-[#eee] bg-[#eee] px-[15px] py-[5px] text-[14.4px] text-[#444] transition-colors hover:border-coral hover:bg-coral hover:text-white"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </Widget>
      )}
    </aside>
  );
}

function Widget({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[10px] border border-[#e6e6e6] bg-white">
      <h2 className="relative mb-5 border-b border-[#e6e6e6] px-5 py-5 text-[21px] font-bold leading-[26px] text-ink before:absolute before:left-0 before:top-5 before:h-[26px] before:w-1 before:bg-coral">
        {title}
      </h2>
      {children}
    </section>
  );
}
