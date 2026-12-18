import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FaqAccordion from "@/components/faq/FaqAccordion";
import { ChevronRightIcon, MailIcon } from "@/components/icons";
import { getFaqPage } from "@/lib/faq";
import { SITE_NAME } from "@/lib/site";
import { toPlainText } from "@/lib/text";

export const metadata: Metadata = {
  title: `FAQ | ${SITE_NAME}`,
  description: `Answers to common questions about booking tours, safaris and day trips in Sri Lanka with ${SITE_NAME}.`,
};

// /faq/ – text comes from the WordPress page "faq", laid out like the live page.
export default async function FaqPage() {
  const page = await getFaqPage();
  if (!page) notFound();

  const all = page.sections.flatMap((s) => s.columns.flat());
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: all.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: toPlainText(i.a) } })),
  };

  return (
    <main>
      <nav aria-label="Breadcrumb" className="bg-mint">
        <ol className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-2 px-5 py-[25px] text-base leading-[26px] text-[#444] sm:px-10">
          <li>
            <Link href="/" className="hover:text-coral">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </li>
          <li className="text-ink">FAQ</li>
        </ol>
      </nav>

      <div className="mx-auto max-w-[1240px] px-5 pt-12 sm:px-[10px] sm:pt-[70px]">
        <header className="pb-10 text-center">
          {page.banner && (
            <Image
              src={page.banner.src}
              alt=""
              width={page.banner.width}
              height={page.banner.height}
              sizes="(max-width: 640px) 100vw, 600px"
              className="mx-auto h-auto w-full max-w-[600px]"
              preload
            />
          )}
          <h1 className="mt-8 text-[32px] font-bold capitalize leading-tight text-ink sm:mt-10 sm:text-[42px]">{page.title}</h1>
          {page.description && <p className="mx-auto mt-4 max-w-[700px] text-base leading-[26px] text-[#444]">{page.description}</p>}
        </header>

        {page.sections.map((section, s) => (
          <section
            key={s}
            className="mb-[60px] rounded-[10px] bg-white px-5 py-[30px] shadow-[0_4px_40px_rgba(43,89,255,0.08)] sm:mb-[30px] md:px-[110px] md:py-[45px]"
          >
            <div className="grid gap-x-5 md:grid-cols-2">
              {section.columns.map((col, c) => (
                <div key={c} className={c > 0 ? "md:mt-[50px]" : ""}>
                  {c === 0 && section.title && <h2 className="mb-5 px-0 text-2xl font-bold capitalize text-black max-md:px-2">{section.title}</h2>}
                  <FaqAccordion items={col} />
                </div>
              ))}
            </div>
          </section>
        ))}

        {page.cta && (
          <section className="pb-[70px] pt-14 text-center sm:pb-[110px] sm:pt-[90px]">
            <h2 className="mx-auto max-w-[360px] text-[32px] font-bold leading-[1.2] text-ink">{page.cta.title}</h2>
            <Link
              href={page.cta.href}
              className="mt-9 inline-flex items-center gap-2 rounded-[5px] border border-coral bg-coral px-[29px] py-[18px] text-base font-semibold capitalize leading-none text-white transition hover:bg-white hover:text-coral"
            >
              <MailIcon className="h-6 w-6" />
              {page.cta.label}
            </Link>
          </section>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
