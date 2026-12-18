import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import RelatedTours from "@/components/product/RelatedTours";
import { getDestination, getDestinationSlugs } from "@/lib/destination";
import { SITE_NAME } from "@/lib/site";
import "./destination.css";

// /tour_destination/<slug>/ – a destination guide (Sigiriya, Ella, Galle…), read from the live page so
// edits in WordPress show up here. Photo hero, the guide content block, then tours under "Explore".

export async function generateStaticParams() {
  return (await getDestinationSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/tour_destination/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getDestination(slug);
  if (!page) return {};
  return {
    title: `${page.title} – ${SITE_NAME}`,
    description: page.description.slice(0, 155),
    openGraph: page.hero.image ? { images: [page.hero.image] } : undefined,
  };
}

export default async function DestinationPage({ params }: PageProps<"/tour_destination/[slug]">) {
  const { slug } = await params;
  const page = await getDestination(slug);
  if (!page) notFound();

  const faqLd = page.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  return (
    <main>
      <section className="relative flex min-h-[340px] items-end overflow-hidden bg-[#0b2a26] md:min-h-[460px]">
        {page.hero.image && <Image src={page.hero.image} alt="" fill sizes="100vw" className="object-cover object-[center_45%]" preload />}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,24,38,.15)_0%,rgba(6,24,38,.35)_45%,rgba(6,24,38,.85)_100%)]" />
        <div className="relative w-full px-5 pb-9 text-center text-white md:pb-14">
          <p className="mx-auto mb-3.5 w-max max-w-full rounded-[30px] border border-white/35 bg-white/15 px-4 py-[7px] text-xs font-semibold leading-[1.3] tracking-[0.5px] backdrop-blur-md md:text-sm">
            {page.hero.chip}
          </p>
          <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-[-0.5px] [text-shadow:0_4px_24px_rgba(0,0,0,.45)] md:text-[64px]">{page.title}</h1>
          {page.hero.subtitle && (
            <p className="mt-3.5 px-2.5 text-[13px] font-medium tracking-[0.3px] opacity-90 [text-shadow:0_2px_10px_rgba(0,0,0,.5)] md:px-0 md:text-base">{page.hero.subtitle}</p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-5 pt-20 sm:px-10 md:pt-[110px]">
        <div className="cdx" dangerouslySetInnerHTML={{ __html: page.html }} />
      </div>

      <div className="pt-16 md:pt-[110px]">
        <RelatedTours tours={page.tours} title="Explore" />
      </div>

      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />}
    </main>
  );
}
