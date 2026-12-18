import { WhatsAppIcon } from "@/components/icons";
import { whatsappHref } from "@/lib/site";

// Floating WhatsApp button, bottom-right on every page.
// TODO: fire the Meta pixel "Contact" event here once the cookie banner and tracking are added.
export default function WhatsAppButton() {
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-4 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition hover:scale-105 sm:bottom-6 sm:right-6 max-lg:[body[data-sticky-bar]_&]:bottom-[92px]"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
