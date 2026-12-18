// Currencies for showing prices (safe in client components).
// Prices come from WooCommerce in US dollars; other currencies are for information only –
// bookings are charged in USD on the WordPress checkout.

export type CurrencyCode = "USD" | "EUR" | "GBP" | "AUD" | "LKR";
export type Rates = Record<CurrencyCode, number>;

/** The site's own rupee rate (same as the live site), so LKR shows our real rupee prices. */
export const LKR_RATE = 330;

export const CURRENCIES: { code: CurrencyCode; name: string; symbol: string }[] = [
  { code: "USD", name: "US dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British pound", symbol: "£" },
  { code: "AUD", name: "Australian dollar", symbol: "A$" },
  { code: "LKR", name: "Sri Lankan rupee", symbol: "LKR " },
];

/** Used until today's rates arrive (same numbers as the live site). */
export const FALLBACK_RATES: Rates = { USD: 1, EUR: 0.92, GBP: 0.79, AUD: 1.52, LKR: LKR_RATE };

export const isCurrency = (c: unknown): c is CurrencyCode => CURRENCIES.some((x) => x.code === c);

/**
 * A USD amount in another currency, like the live site: "€193", "£7.90", "LKR 69,300".
 * Cents only below 20, never for rupees (rounded to the nearest 10).
 */
export function convertPrice(usd: number, code: Exclude<CurrencyCode, "USD">, rates: Rates): string {
  const raw = usd * (rates[code] ?? FALLBACK_RATES[code]);
  // Rupees to the nearest 10, so prices set in LKR (e.g. safari jeeps) come back exact: 11,999 → 12,000.
  const value = code === "LKR" && raw >= 100 ? Math.round(raw / 10) * 10 : raw;
  const dec = code !== "LKR" && value < 20 ? 2 : 0;
  const symbol = CURRENCIES.find((c) => c.code === code)!.symbol;
  return symbol + value.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
