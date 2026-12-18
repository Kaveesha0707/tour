import { cacheLife } from "next/cache";
import CookieSettingsButton from "@/components/consent/CookieSettingsButton";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { CONTACT, FOOTER_MENUS, SITE_NAME, siteHref } from "@/lib/site";

export default async function Footer() {
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 pb-10 pt-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
        <div>
          <p className="text-xl font-extrabold leading-tight">
            Ceylon <span className="text-teal">Explore</span> <span className="text-coral">Guide</span>
          </p>
          <p className="mt-3 max-w-xs text-sm text-white/70">
            Private Sri Lanka tours, safaris and day trips with friendly local guides.
          </p>
        </div>

        {FOOTER_MENUS.map((menu) => (
          <nav key={menu.title} aria-label={menu.title}>
            <h2 className="text-base font-semibold">{menu.title}</h2>
            <ul className="mt-5 space-y-3 text-[15px] text-white/90">
              {menu.links.map((link) => (
                <li key={link.label}>
                  <a href={siteHref(link.path)} className="hover:text-teal">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="text-base font-semibold">Contact Info</h2>
          <ul className="mt-5 space-y-4 text-[15px] text-white/90">
            <li className="flex gap-3">
              <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
              {CONTACT.address}
            </li>
            <li>
              <a href={CONTACT.phoneHref} className="flex gap-3 hover:text-teal">
                <PhoneIcon className="h-5 w-5 shrink-0 text-teal" />
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex gap-3 [overflow-wrap:anywhere] hover:text-teal">
                <MailIcon className="h-5 w-5 shrink-0 text-teal" />
                {CONTACT.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        <div className="flex flex-col gap-3 border-t border-white/15 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_NAME}. All rights reserved. ·{" "}
            <CookieSettingsButton className="underline-offset-2 hover:text-teal hover:underline" />
          </p>
          <p>We accept Visa · Mastercard · American Express · JCB</p>
        </div>
      </div>
    </footer>
  );
}
