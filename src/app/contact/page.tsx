import type { Metadata } from "next";
import Image from "next/image";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import ContactForm from "@/components/pages/ContactForm";
import { ChatIcon } from "@/components/pages/pageIcons";
import SectionHeading from "@/components/pages/SectionHeading";
import PageBanner from "@/components/tours/PageBanner";
import { CONTACT, liveHref, SITE_NAME, whatsappHref } from "@/lib/site";

export const metadata: Metadata = {
  title: `Contact Ceylon Explore Guide | Sri Lanka Tours`,
  description: `Contact ${SITE_NAME}: ${CONTACT.address}. Phone and WhatsApp ${CONTACT.phoneDisplay}, email ${CONTACT.email}. We are at your disposal 7 days a week!`,
};

const DETAILS = [
  { label: "Location", Icon: PinIcon, value: CONTACT.address, href: undefined },
  { label: "Phone Number", Icon: PhoneIcon, value: CONTACT.phoneDisplay, href: CONTACT.phoneHref },
  { label: "Email us", Icon: MailIcon, value: CONTACT.email, href: `mailto:${CONTACT.email}` },
];

// /contact/ – map, then a card with contact details, a "call our expert" box and the contact form (like the live page).
export default function ContactPage() {
  return (
    <main>
      <PageBanner title="Contact Us" />

      <iframe
        title="Map of Sri Lanka"
        src="https://maps.google.com/maps?q=sri%20lanka&t=m&z=7&output=embed&iwloc=near"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-[420px] w-full border-0 bg-mint"
      />

      <section className="relative -mt-[130px] px-[10px] pb-[120px] sm:px-[30px]">
        <div className="mx-auto max-w-[1220px] rounded-[10px] bg-white px-5 pb-[70px] pt-20 shadow-[0_10px_40px_rgba(60,120,255,0.07)] sm:px-[30px] lg:px-20">
          <SectionHeading center label="Contact Us" title="Get In Touch" text="We are at your disposal 7 days a week!" />

          <div className="mt-[35px] grid grid-cols-1 gap-10 lg:grid-cols-[326px_minmax(0,1fr)] lg:gap-0">
            {/* Left: address, phone, email and the product expert box */}
            <div className="lg:border-r lg:border-[#e6e6e6] lg:px-[30px] lg:pt-[15px]">
              <ul className="space-y-[30px]">
                {DETAILS.map(({ label, Icon, value, href }) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[10px] bg-teal/10 text-teal">
                      <Icon className="h-10 w-10" />
                    </span>
                    <div className="min-w-0">
                      <p className="mb-2.5 text-base font-bold leading-[19px] text-[#444]">{label}</p>
                      {href ? (
                        <a href={href} className="break-all text-base leading-[22px] text-[#444] hover:text-coral">
                          {value}
                        </a>
                      ) : (
                        <p className="text-base leading-[22px] text-[#444]">{value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-[30px] rounded-[10px] border border-[#e6e6e6] bg-white p-[15px] sm:p-[30px] lg:pt-[30px]">
                <div className="flex items-center gap-2.5 border-b border-[#e6e6e6] pb-[17px]">
                  <Image
                    src="https://ceylonexploreguide.com/wp-content/uploads/2026/11/cropped_circle_image-1.png"
                    alt="Need help?"
                    width={60}
                    height={60}
                    className="h-[60px] w-[60px] shrink-0 rounded-full"
                  />
                  <div>
                    <p className="text-sm leading-4 text-[#444]">Call our product expert</p>
                    <a href={CONTACT.phoneHref} className="mt-1 block whitespace-nowrap text-base font-bold text-coral hover:underline">
                      {CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-[17px] flex items-center justify-center gap-2 rounded-[5px] border border-coral px-4 py-3 text-base capitalize text-coral transition-colors hover:bg-coral hover:text-white"
                >
                  <ChatIcon className="h-4 w-4" />
                  Chat With Us
                </a>
              </div>
            </div>

            {/* Right: the form */}
            <div className="lg:pl-10 lg:pt-[15px]">
              <h2 className="mb-[11px] text-2xl font-bold capitalize leading-[1.2] text-ink">Leave A Reply</h2>
              <p className="mb-[35px] text-base leading-[26px] text-[#444]">
                Your email address will not be published. Required fields are marked *
              </p>
              <ContactForm endpoint={liveHref("/wp-json/contact-form-7/v1/contact-forms/800/feedback")} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
