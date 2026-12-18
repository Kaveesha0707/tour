// Price formatting (safe to use in client components).

/** Price with cents only when needed, like the live booking form: "$36.36", "$42". */
export function formatExactPrice(amount: number, currency = "USD"): string {
  const cents = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(amount);
}

/** Whole-number price like the live site's cards, e.g. "$15". */
export function formatPrice(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
}

/** Price with ".00" like the live tour lists, e.g. "$420.00", "$36.36". */
export function formatListPrice(amount: number): string {
  return formatExactPrice(amount).replace(/^\$([\d,]+)$/, "$$$1.00");
}
