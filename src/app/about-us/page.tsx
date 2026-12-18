import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AwardIcon, ShieldCheckIcon, StarsIcon, SuitcaseIcon, TaxiIcon } from "@/components/pages/pageIcons";
import SectionHeading from "@/components/pages/SectionHeading";
import TestimonialSlider from "@/components/pages/TestimonialSlider";
import PageBanner from "@/components/tours/PageBanner";
import { TESTIMONIALS } from "@/lib/home-data";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `About Us – ${SITE_NAME}`,
  description:
    "Ceylon Explore Guide was launched in 2026, built on more than six years of experience in Sri Lanka's tourism industry. Reliable, fully insured private tours.",
};

const UPLOADS = "https://ceylonexploreguide.com/wp-content/uploads/";

const STEPS = [
  {
    title: "Tell us what you want to do",
    text: "Our team makes your journey smooth and memorable with carefully planned tours, comfortable transport, knowledgeable local guides, and friendly support from start to finish. We handle details. We care.",
    Icon: SuitcaseIcon,
    tone: "bg-coral/15 text-coral",
    size: "h-[60px] w-[60px]",
  },
  {
    title: "Share your travel preference",
    text: "Tell us what you enjoy, where you’d like to go, and how you like to travel. Share your activities, travel dates, budget, and special requests so we can plan a trip that suits your needs. Your way, too",
    Icon: TaxiIcon,
    tone: "bg-[#2b59ff]/15 text-[#2b59ff]",
    size: "h-[70px] w-[70px]",
  },
  {
    title: "We’ll give you recommendations",
    text: "Based on your travel preferences, we’ll recommend tours, activities, and destinations that fit your interests, schedule, and budget, helping you plan a memorable Sri Lankan journey with ease and joy!",
    Icon: StarsIcon,
    tone: "bg-teal/15 text-teal",
    size: "h-[70px] w-[70px]",
  },
];

// Same order as the live About page slider.
const REVIEW_ORDER = ["Alischer Ikramutdinov", "Anna Huster", "Kalvin Huey", "Fouillat Christine"];
const reviews = REVIEW_ORDER.map((n) => TESTIMONIALS.find((t) => t.name === n)).filter((t) => t !== undefined);

// /about-us/ – same sections as the live page: intro with photo, 3 steps, reviews.
export default function AboutPage() {
  return (
    <main>
      <PageBanner title="About Us" />

      {/* Intro: compass, heading, text, badges and the team photo, over a faint world map (with the dot patterns). */}
      <section className="relative isolate overflow-hidden px-5 py-20 sm:px-[30px] lg:py-[120px]">
        <Image
          src={`${UPLOADS}2022/07/Mask-about-bg.png`}
          alt=""
          fill
          sizes="(min-width: 1024px) 100vw, 1920px"
          className="-z-10 object-cover object-center lg:object-[0_-30px]"
        />
        <div className="mx-auto grid max-w-[1220px] items-start gap-x-[58px] gap-y-14 lg:grid-cols-[minmax(0,695px)_minmax(0,467px)]">
          <div>
            <Image src={`${UPLOADS}2022/07/dial.png`} alt="" width={101} height={125} className="mb-[30px] h-[125px] w-[101px] lg:mt-10" />
            <div className="lg:pr-[208px]">
              <SectionHeading label="Welcome To Ceylone Explore Guide" title="Discover Our Travel Guideline" />
            </div>
            <div className="mt-8 grid gap-x-[60px] gap-y-10 md:grid-cols-[minmax(0,387px)_1fr]">
              <p className="text-base leading-[26px] text-[#444]">
                Our Journey Ceylon Explore Guide was launched in 2026, built on more than six years of experience in Sri
                Lanka’s tourism industry. We make it easy to discover and book popular tours and destinations across the
                island. Our team is committed to providing memorable experiences, reliable service, and great value for every
                traveller.
              </p>
              <ul className="space-y-5">
                <li className="flex flex-col gap-2.5 md:flex-row md:items-center">
                  <AwardIcon className="h-[50px] w-[50px] shrink-0 text-teal" />
                  <b className="text-base font-bold leading-[26px] text-ink md:max-w-[130px]">Reliable &amp; Fully Insured</b>
                </li>
                <li className="flex flex-col gap-2.5 md:flex-row md:items-center">
                  <ShieldCheckIcon className="h-[50px] w-[50px] shrink-0 text-teal" />
                  <b className="text-base font-bold leading-[26px] text-ink">Trusted and Certified</b>
                </li>
              </ul>
            </div>
            <Link
              href="/contact/"
              className="mt-[30px] inline-block rounded-[5px] border border-[#6ec1e4] bg-coral px-[31px] py-[21px] text-base font-semibold leading-4 text-white transition-colors hover:bg-ink"
            >
              Contact Us
            </Link>
          </div>
          <Image
            src={`${UPLOADS}2026/11/tourradar-about-us-467x623-1.png`}
            alt="The Ceylon Explore Guide team at a TourRadar event"
            width={467}
            height={623}
            sizes="(min-width: 1024px) 467px, 100vw"
            className="w-full rounded-[10px]"
            preload
          />
        </div>
      </section>

      <hr className="mx-auto max-w-[1200px] border-[#e6e6e6]" />

      {/* 3 steps */}
      <section className="px-5 pb-20 pt-20 lg:pb-[110px] lg:pt-[120px]">
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            center
            label="3 Steps For The Perfect Trip"
            title="Find Travel Perfection"
            text="Discover a Sri Lanka trip tailored to you. From unforgettable activities to comfortable transport and helpful local guides, we’ll help you plan a journey that fits your interests and travel style."
          />
          <ul className="mt-9 grid gap-5 md:grid-cols-3">
            {STEPS.map(({ title, text, Icon, tone, size }) => (
              <li key={title} className="rounded-[10px] bg-white px-5 pb-[70px] pt-[70px] text-center shadow-[0_10px_40px_rgba(60,120,255,0.07)] md:px-[50px]">
                <span className={`mx-auto flex h-[120px] w-[120px] items-center justify-center [clip-path:polygon(50%_0,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)] ${tone}`}>
                  <Icon className={size} />
                </span>
                <h3 className="mb-2.5 mt-5 text-xl font-bold leading-[26px] text-ink">{title}</h3>
                <p className="text-base leading-[26px] text-[#444]">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews */}
      <section className="border-t border-[#e6e6e6] px-[10px] pb-[68px] pt-0 sm:mx-[30px] sm:px-0 lg:pb-[108px]">
        <div className="mx-auto max-w-[1220px] pt-4">
          <SectionHeading center label="Testimonials" title="What Our Happy Clients Say" />
          <div className="mt-5">
            <TestimonialSlider items={reviews} />
          </div>
        </div>
      </section>
    </main>
  );
}
