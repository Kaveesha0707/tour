// Line icons for the About and Contact pages (drawn to look like the live site's icon font).
type P = { className?: string };
const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function AwardIcon({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" {...line} strokeWidth="1.6" className={className} aria-hidden="true">
      <circle cx="24" cy="18" r="12" />
      <circle cx="24" cy="18" r="8" />
      <path d="m24 13.2 1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" />
      <path d="m16 27.5-6 11.5 5.2-.8 2.6 4.6 5.4-11.6M32 27.5l6 11.5-5.2-.8-2.6 4.6-5.4-11.6" />
    </svg>
  );
}

export function ShieldCheckIcon({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" {...line} strokeWidth="1.6" className={className} aria-hidden="true">
      <path d="M24 4 7 10v12c0 10.5 7.2 18.8 17 22 9.8-3.2 17-11.5 17-22V10z" />
      <path d="M24 8.3 11 13v9c0 8.3 5.5 15 13 17.8C31.5 37 37 30.3 37 22v-9z" />
      <path d="m17 24 5 5 10-10" />
    </svg>
  );
}

export function SuitcaseIcon({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" {...line} strokeWidth="2" className={className} aria-hidden="true">
      <rect x="6" y="13" width="36" height="29" rx="6" />
      <path d="M17 13V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M15 13v29M33 13v29" />
    </svg>
  );
}

export function TaxiIcon({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" {...line} strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="M19 8h10v5H19zM21 4h6v4" />
      <path d="M12 21 15 13h18l3 8" />
      <path d="M8 21h32a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V23a2 2 0 0 1 2-2z" />
      <circle cx="14" cy="28.5" r="3" />
      <circle cx="34" cy="28.5" r="3" />
      <path d="M20 31h8M10 36v4h6v-4M32 36v4h6v-4M18 17h12" />
    </svg>
  );
}

export function StarsIcon({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" {...line} strokeWidth="1.8" className={className} aria-hidden="true">
      <path d="m26 16 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" />
      <path d="m10 6 1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8L4.5 10l3.8-.5zM40 5l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4z" />
    </svg>
  );
}

export function ChatIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" {...line} strokeWidth="1.6" className={className} aria-hidden="true">
      <path d="M8 15H6l-3 3V7a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v1" />
      <path d="M21 20.5 18.5 18H12a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3z" />
    </svg>
  );
}
