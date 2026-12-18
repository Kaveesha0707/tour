import { cacheLife } from "next/cache";
import { FALLBACK_RATES, LKR_RATE, type Rates } from "@/lib/currency";

// Today's exchange rates from USD (free open.er-api.com feed, no key), refreshed every few hours.
// If the feed cannot be reached we keep the fallback rates. LKR always uses the site's own rate.

export async function getRates(): Promise<Rates> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return FALLBACK_RATES;
    const data = (await res.json()) as { rates?: Record<string, number> };
    const pick = (c: keyof Rates) => (typeof data.rates?.[c] === "number" && data.rates[c] > 0 ? data.rates[c] : FALLBACK_RATES[c]);
    return { USD: 1, EUR: pick("EUR"), GBP: pick("GBP"), AUD: pick("AUD"), LKR: LKR_RATE };
  } catch {
    return FALLBACK_RATES;
  }
}
