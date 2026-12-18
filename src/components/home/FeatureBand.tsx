// Coral strip with three promises, as on the live home page.
const ITEMS = [
  {
    label: "24/7 Customer Support",
    icon: <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1v-5zm16 0h-3v6h2a1 1 0 0 0 1-1v-5zM17 20c0 1.5-2 2-5 2" />,
  },
  { label: "Best Price Guarantee", icon: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16.5 9" /></> },
  { label: "Unforgettable Travel Experience", icon: <path d="M21 3L3 10.5l7.5 3 3 7.5L21 3z" /> },
];

export default function FeatureBand() {
  return (
    <section className="bg-coral">
      <ul className="mx-auto grid max-w-[1280px] gap-8 px-4 py-12 sm:px-10 md:grid-cols-3 md:py-16">
        {ITEMS.map((item) => (
          <li key={item.label} className="flex items-center gap-4 text-white md:justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-12 w-12 shrink-0">
              {item.icon}
            </svg>
            <span className="max-w-[200px] text-xl font-bold leading-snug">{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
