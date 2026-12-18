import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { HeartIcon, StarIcon } from "@/components/icons";
import TourBooking from "@/components/product/booking/TourBooking";
import RelatedTours from "@/components/product/RelatedTours";
import {
  Block,
  DiscountTable,
  FaqList,
  Features,
  Gallery,
  IncludedExcluded,
  Itinerary,
  Prose,
  Reviews,
} from "@/components/product/Sections";
import TrackProductView from "@/components/tracking/TrackProductView";
import ShareButton from "@/components/product/ShareButton";
import {
  SafariDateTime,
  SafariOptions,
  SafariPickup,
  SafariProvider,
  SafariStickyBar,
  SafariSummary,
  type PickupGroup,
  type PickupPoint,
} from "@/components/product/safari/SafariBooking";
import { getProductPage, getProductSlugs, type ProductPage } from "@/lib/product";
import { liveHref, SITE_NAME } from "@/lib/site";
import { toPlainText } from "@/lib/text";

// Tour page: /product/<slug>/ (same URLs as the live WooCommerce site).

const UDAWALAWE_ID = 6066;

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getProductPage(slug);
  if (!page) return {};
  return {
    title: `${page.tour.name} – ${SITE_NAME}`,
    description: page.tour.summary,
    openGraph: page.tour.image ? { images: [page.tour.image.src] } : undefined,
  };
}

export default async function ProductPageRoute({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const page = await getProductPage(slug);
  if (!page) notFound();

  const { tour } = page;
  const bookUrl = liveHref(tour.path);
  const safari = tour.id === UDAWALAWE_ID ? splitSafariDescription(page.descriptionHtml) : null;

  const head = (
    <>
      <h1 className="text-[30px] font-extrabold leading-[1.15] tracking-[-0.01em] text-deep sm:text-[40px]">{tour.name}</h1>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {tour.reviewCount > 0 ? (
          <span className="flex items-center gap-1 text-sm font-semibold text-deep">
            <StarIcon className="h-4 w-4 text-[#f5a623]" />
            {tour.rating.toFixed(1)}
            <a href="#reviews" className="font-normal text-muted underline">
              ({tour.reviewCount} review{tour.reviewCount === 1 ? "" : "s"})
            </a>
          </span>
        ) : (
          <span className="rounded-full bg-[#e3f5f1] px-3 py-1 text-[13px] font-semibold text-teal-dark">New activity</span>
        )}
        <div className="flex items-center gap-5">
          <a href={liveHref("/wishlist/")} className="flex items-center gap-2 text-[15px] font-semibold text-deep underline underline-offset-4">
            <HeartIcon className="h-5 w-5" />
            Add to wishlist
          </a>
          <ShareButton title={tour.name} />
        </div>
      </div>
    </>
  );

  const layout = (left: ReactNode, right: ReactNode) => (
    <div className="mt-6 grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_390px]">
      <div className="min-w-0">{left}</div>
      <aside className="order-first lg:order-none">
        <div className="lg:sticky lg:top-24">{right}</div>
      </aside>
    </div>
  );

  return (
    <main className="pb-24 lg:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        {head}
        <div className="mt-6">
          <Gallery images={page.images} title={tour.name} />
        </div>
        <Features items={page.features} />
        <TrackProductView item={{ id: tour.id, name: tour.name, price: tour.price, category: tour.kind }} />

        {safari ? (
          <SafariProvider productId={tour.id} productName={tour.name} bookUrl={bookUrl}>
            {layout(
              <SafariContent page={page} parts={safari} />,
              <div className="hidden lg:block">
                <SafariSummary />
              </div>,
            )}
            <SafariStickyBar fromPrice={tour.price} />
          </SafariProvider>
        ) : (
          layout(
            <TourContent page={page} />,
            <>
              <div className="pt-8 lg:pt-0">
                <TourBooking
                  options={page.booking}
                  productId={tour.id}
                  productName={tour.name}
                  bookUrl={bookUrl}
                  isMultiDay={tour.kind === "multi"}
                />
              </div>
              <DiscountTable rows={page.booking.discounts} />
            </>,
          )
        )}
      </div>
      <RelatedTours tours={page.related} />
    </main>
  );
}

function TourContent({ page }: { page: ProductPage }) {
  return (
    <>
      <Block>
        <Prose html={page.descriptionHtml} />
      </Block>
      <IncludedExcluded included={page.included} excluded={page.excluded} />
      <Itinerary steps={page.plan} />
      <FaqList items={page.faq} />
      <Reviews rating={page.tour.rating} count={page.tour.reviewCount} />
    </>
  );
}

function SafariContent({ page, parts }: { page: ProductPage; parts: SafariParts }) {
  return (
    <>
      <Block>
        <Prose html={parts.intro} />
      </Block>
      <IncludedExcluded included={page.included} excluded={page.excluded} />
      {parts.bring && (
        <Block>
          <Prose html={parts.bring} />
        </Block>
      )}
      <Block title="Choose your safari">
        <SafariOptions />
      </Block>
      <Block id="pickup-location" title="Pick-up location">
        <SafariPickup main={parts.main} points={parts.points} groups={parts.groups} />
      </Block>
      <Block id="date-time" title="Date and start time">
        <SafariDateTime />
        {/* On phones the booking card comes right after the form. */}
        <div className="mt-9 lg:hidden">
          <SafariSummary />
        </div>
      </Block>
      <Block>
        <Prose html={parts.rest} />
      </Block>
      <Itinerary steps={page.plan} />
      <FaqList items={page.faq} />
      <Reviews rating={page.tour.rating} count={page.tour.reviewCount} />
    </>
  );
}

// The Udawalawe description holds the live site's custom blocks. We show its text parts
// and replace the "Choose your safari" and "Pick-up location" blocks with the booking form.
type SafariParts = { intro: string; bring: string; rest: string; main: PickupPoint; points: PickupPoint[]; groups: PickupGroup[] };

function splitSafariDescription(html: string): SafariParts | null {
  const body = html.trim().replace(/^<div class="cegp">/, "").replace(/<\/div>\s*$/, "");
  const at = (s: string) => body.indexOf(s);
  const two = at('<div class="cegp-two">');
  const choose = at("<h2>Choose your safari</h2>");
  const pick = at("<h2>Pick-up location</h2>");
  const know = at("<h2>Know before you go</h2>");
  if (choose < 0 || pick < choose || know < pick) return null;

  const loc = body.slice(pick, know);
  const attr = (name: string) => {
    const m = loc.match(new RegExp(`${name}="([^"]*)"`));
    return m ? JSON.parse(toPlainText(m[1])) : null;
  };
  const main: PickupPoint = attr("data-main") ?? { n: "Udawalawe National Park", a: 6.4389, o: 80.888 };
  const points: PickupPoint[] = attr("data-points") ?? [];
  const groups: PickupGroup[] = [...loc.matchAll(/<div class="cegp-lgrp">\s*<h4>([\s\S]*?)<\/h4>\s*<ul>([\s\S]*?)<\/ul>/g)].map((m) => ({
    title: toPlainText(m[1]),
    places: [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((l) => toPlainText(l[1])),
  }));

  const wrap = (s: string) => (s.trim() ? `<div class="cegp">${s}</div>` : "");
  return {
    intro: wrap(body.slice(0, two > 0 && two < choose ? two : choose)),
    bring: wrap(two > 0 && two < choose ? body.slice(two, choose) : ""),
    rest: wrap(body.slice(know)),
    main,
    points,
    groups,
  };
}
