"use client";

import { useEffect, useState } from "react";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "@/components/icons";

export type ResolvedMenuItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export default function MobileMenu({ menu }: { menu: ResolvedMenuItem[] }) {
  const [open, setOpen] = useState(false);

  // Close with the Escape key and stop the page behind from scrolling while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full p-2 text-ink hover:bg-mint"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        <MenuIcon className="h-6 w-6" />
      </button>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-brand-dark/50" onClick={close} />
          <nav className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-white p-4 shadow-xl">
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={close} className="rounded-full p-2 text-ink hover:bg-mint" aria-label="Close menu">
                <CloseIcon className="h-6 w-6" />
              </button>
            </div>
            <ul className="divide-y divide-black/5 text-base font-medium text-ink">
              {menu.map((item) =>
                item.children ? (
                  <li key={item.label}>
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between px-2 py-3">
                        {item.label}
                        <ChevronDownIcon className="h-5 w-5 transition group-open:rotate-180" />
                      </summary>
                      <ul className="pb-2 pl-4 text-sm font-normal">
                        {item.href && (
                          <li>
                            <a href={item.href} onClick={close} className="block px-2 py-2 font-medium hover:text-coral">
                              All {item.label.toLowerCase()}
                            </a>
                          </li>
                        )}
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <a href={child.href} onClick={close} className="block px-2 py-2 hover:text-coral">
                              {child.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ) : (
                  <li key={item.label}>
                    <a href={item.href} onClick={close} className="block px-2 py-3 hover:text-coral">
                      {item.label}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
