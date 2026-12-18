import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBanner from "@/components/tours/PageBanner";
import { getWpPage } from "@/lib/pages";
import { SITE_NAME } from "@/lib/site";
import { toPlainText } from "@/lib/text";

// A text page from WordPress under the photo banner, like the live Privacy / Terms / Cancellation pages.
export default async function WpPageView({ slug }: { slug: string }) {
  const page = await getWpPage(slug);
  if (!page) notFound();
  return (
    <main>
      <PageBanner title={page.title} />
      <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-20 sm:px-10 lg:pb-[100px] lg:pt-[140px]">
        <div className="ceg-post ceg-page" dangerouslySetInnerHTML={{ __html: page.html }} />
      </div>
    </main>
  );
}

export async function wpPageMetadata(slug: string): Promise<Metadata> {
  const page = await getWpPage(slug);
  if (!page) return {};
  const text = toPlainText(page.html).replace(/\s+/g, " ");
  return { title: `${page.title} – ${SITE_NAME}`, description: text.slice(0, 155) };
}
