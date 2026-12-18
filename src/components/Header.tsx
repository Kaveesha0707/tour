import Image from "next/image";
import Link from "next/link";
import MobileMenu, { type ResolvedMenuItem } from "@/components/MobileMenu";
import CurrencyPicker from "@/components/currency/CurrencyPicker";
import { CartIcon, ChevronDownIcon, HeartIcon, UserIcon } from "@/components/icons";
import { LOGO, MAIN_MENU, SITE_NAME, siteHref } from "@/lib/site";

const navLink = "flex items-center gap-1 rounded-full px-3 py-2 text-[15px] font-semibold text-ink transition hover:text-coral";

export default function Header() {
  const menu: ResolvedMenuItem[] = MAIN_MENU.map((item) => ({
    label: item.label,
    href: item.path ? siteHref(item.path) : "",
    children: item.children?.map((c) => ({ label: c.label, href: siteHref(c.path) })),
  }));

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" aria-label={`${SITE_NAME} – home`} className="shrink-0">
          <Image src={LOGO.src} alt={SITE_NAME} width={LOGO.width} height={LOGO.height} preload className="h-5 w-auto sm:h-[26px]" />
        </Link>

        {/* Desktop menu */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center whitespace-nowrap">
            {menu.map((item) =>
              item.children ? (
                <li key={item.label} className="group relative">
                  {item.href ? (
                    <a href={item.href} className={navLink} aria-haspopup="true">
                      {item.label}
                      <ChevronDownIcon className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <button type="button" className={navLink} aria-haspopup="true">
                      {item.label}
                      <ChevronDownIcon className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <ul className="invisible absolute left-0 top-full w-72 rounded-xl bg-white p-2 opacity-0 shadow-lg ring-1 ring-black/5 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <a href={child.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-mint hover:text-coral">
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.label}>
                  <a href={item.href} className={`${navLink} ${item.href === "/" ? "text-coral" : ""}`}>
                    {item.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        {/* Wishlist, account and cart stay on WordPress in phase 1 */}
        <div className="flex items-center gap-1 text-ink">
          <CurrencyPicker />
          <a href={siteHref("/wishlist/")} aria-label="Wishlist" className="hidden rounded-full p-2 hover:text-coral sm:block">
            <HeartIcon className="h-[22px] w-[22px]" />
          </a>
          <a href={siteHref("/my-account/")} aria-label="My account" className="hidden rounded-full p-2 hover:text-coral sm:block">
            <UserIcon className="h-[22px] w-[22px]" />
          </a>
          <a href={siteHref("/cart/")} aria-label="Cart" className="rounded-full p-2 hover:text-coral">
            <CartIcon className="h-6 w-6" />
          </a>
          <MobileMenu menu={menu} />
        </div>
      </div>
    </header>
  );
}
