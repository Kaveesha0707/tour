"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ComponentProps } from "react";
import type { DestCard, DestFilter, DestinationsPage } from "@/lib/destinations";

// The whole live /destinations/ block: hero search, "explore by interest", the filterable
// card grid, the 9 provinces and the closing call to action. Filters work like the live page.

const matches = (card: DestCard, filter: DestFilter) =>
  filter.startsWith("ty:") ? card.types.includes(filter.slice(3)) : filter.startsWith("pr:") ? card.province === filter.slice(3) : true;

/** next/link for pages built here, a plain link for the live site. */
function SmartLink({ href, ...rest }: ComponentProps<"a"> & { href: string }) {
  return href.startsWith("/") ? <Link href={href} {...rest} /> : <a href={href} {...rest} />;
}

const cardText = (c: DestCard) => `${c.tags.join(" ")} ${c.title} ${c.location} ${c.description}`.toLowerCase();

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function HeroSearch({ cards, placeholder }: { cards: DestCard[]; placeholder: string }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const listId = useId();

  const term = query.toLowerCase().trim();
  const results = useMemo(
    () =>
      term
        ? cards
            .filter((c) => cardText(c).includes(term))
            .sort((a, b) => Number(!a.name.startsWith(term)) - Number(!b.name.startsWith(term)))
            .slice(0, 6)
        : [],
    [cards, term],
  );
  const shown = open && term !== "";

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      setOpen(true);
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const pick = results[active] ?? results[0];
      if (!pick) return;
      if (pick.href.startsWith("/")) router.push(pick.href);
      else window.location.href = pick.href;
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="cd-search" ref={box}>
      {shown && (
        <div className="cd-sug" role="listbox" id={listId}>
          {results.length ? (
            results.map((c, i) => (
              <SmartLink key={c.href} href={c.href} role="option" aria-selected={i === active} className={i === active ? "act" : undefined}>
                <span className="cd-sug-img">
                  <Image src={c.image} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span>
                  {c.title}
                  <small>{c.location}</small>
                </span>
              </SmartLink>
            ))
          ) : (
            <div className="none">No destinations found</div>
          )}
        </div>
      )}
      <input
        type="search"
        placeholder={placeholder}
        aria-label="Search destinations"
        role="combobox"
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

export default function DestinationsExplorer({ data }: { data: DestinationsPage }) {
  const [filter, setFilter] = useState<DestFilter>("all");
  const { hero, interest, all, provinces, cta } = data;
  const visible = all.cards.filter((c) => matches(c, filter));

  const jump = (f: DestFilter) => {
    setFilter(f);
    document.getElementById("cd-all")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="cd">
      <section className="cd-hero">
        <Image src={hero.image} alt="" fill sizes="(min-width: 1280px) 1200px, 100vw" className="cd-hero-img" preload />
        <div className="cd-hin">
          <span className="cd-eye">{hero.eyebrow}</span>
          <h2 className="cd-hero-title">
            {hero.title} <span>{hero.highlight}</span>
          </h2>
          <p>{hero.text}</p>
          <HeroSearch cards={all.cards} placeholder={hero.placeholder} />
          <div className="cd-stats">
            {hero.stats.map((s) => (
              <span key={s.label}>
                <b>{s.value}</b>
                {s.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="cd-sec">
        <span className="cd-eye2">{interest.eyebrow}</span>
        <h2>{interest.title}</h2>
        <div className="cd-cats">
          {interest.categories.map((c) => (
            <button key={c.filter} type="button" className="cd-cat" onClick={() => jump(c.filter)}>
              <span className="cd-cimg">
                <Image src={c.image} alt="" fill sizes="(min-width: 1280px) 224px, (min-width: 768px) 30vw, 100vw" />
              </span>
              <span className="cd-cic" aria-hidden>
                {c.icon}
              </span>
              <span className="cd-cbd">
                <b>{c.title}</b>
                <small>{c.text}</small>
                <em>{c.count} →</em>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="cd-sec scroll-mt-24" id="cd-all">
        <div className="cd-bar">
          <h2>
            {all.title} <span className="cd-count">({visible.length})</span>
          </h2>
          <div className="cd-chips">
            {all.chips.map((c) => (
              <button key={c.filter} type="button" className={c.filter === filter ? "on" : undefined} aria-pressed={c.filter === filter} onClick={() => setFilter(c.filter)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="cd-grid">
          {visible.map((c) => (
            <SmartLink key={c.href} className="cd-card" href={c.href}>
              <span className="cd-ph">
                <Image src={c.image} alt={c.title} fill sizes="(min-width: 1280px) 282px, (min-width: 768px) 32vw, 100vw" className="cd-img" />
                <span className="cd-tags">
                  {c.tags.map((t) => (
                    <i key={t}>{t}</i>
                  ))}
                </span>
              </span>
              <span className="cd-bd">
                <span className="cd-t">{c.title}</span>
                <span className="cd-loc">
                  <PinIcon /> {c.location}
                </span>
                <span className="cd-d">{c.description}</span>
                <span className="cd-go">
                  {c.go} <b>→</b>
                </span>
              </span>
            </SmartLink>
          ))}
        </div>
        {!visible.length && <p className="cd-empty">{all.empty}</p>}
      </section>

      <section className="cd-sec">
        <span className="cd-eye2">{provinces.eyebrow}</span>
        <h2>{provinces.title}</h2>
        <div className="cd-provs">
          {provinces.items.map((p) => (
            <button key={p.filter} type="button" className="cd-prov" onClick={() => jump(p.filter)}>
              <span className="cd-pn">{p.name}</span>
              <span className="cd-pc">{p.count}</span>
              <span className="cd-pl">{p.places}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="cd-cta">
        <div>
          <h3>{cta.title}</h3>
          <p>{cta.text}</p>
        </div>
        <SmartLink href={cta.href}>{cta.label} →</SmartLink>
      </div>
    </div>
  );
}
