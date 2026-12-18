"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { convertPrice, FALLBACK_RATES, isCurrency, type CurrencyCode, type Rates } from "@/lib/currency";
import { formatExactPrice, formatListPrice, formatPrice } from "@/lib/format";

// Which currency the visitor picked (saved in this browser), and today's rates from the server.
// Pages are built in USD; after loading, prices switch to the visitor's currency.

const KEY = "ceg_cur";
const EVENT = "ceg:currency";

function readCode(): CurrencyCode {
  try {
    const c = localStorage.getItem(KEY);
    return isCurrency(c) ? c : "USD";
  } catch {
    return "USD";
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

type Ctx = { code: CurrencyCode; rates: Rates; setCode: (c: CurrencyCode) => void };
const CurrencyContext = createContext<Ctx>({ code: "USD", rates: FALLBACK_RATES, setCode: () => {} });

export function CurrencyProvider({ rates, children }: { rates: Rates; children: ReactNode }) {
  const code = useSyncExternalStore(subscribe, readCode, () => "USD" as const);
  const setCode = useCallback((c: CurrencyCode) => {
    try {
      localStorage.setItem(KEY, c);
    } catch {
      /* private mode: the choice lasts for this page only */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  const value = useMemo(() => ({ code, rates, setCode }), [code, rates, setCode]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);

export type PriceStyle = "exact" | "list" | "whole";
const USD_FORMAT: Record<PriceStyle, (n: number) => string> = { exact: formatExactPrice, list: formatListPrice, whole: formatPrice };

/** Formatter for USD amounts in the visitor's currency. USD keeps each place's own style. */
export function useMoney() {
  const { code, rates } = useCurrency();
  return useCallback(
    (usd: number, style: PriceStyle = "exact") => (code === "USD" ? USD_FORMAT[style](usd) : convertPrice(usd, code, rates)),
    [code, rates],
  );
}

/** A USD price shown in the visitor's currency (works inside server components too). */
export function Money({ usd, style = "exact" }: { usd: number; style?: PriceStyle }) {
  const money = useMoney();
  // translate="no": Google Translate must not wrap prices, they change when the currency does.
  return <span translate="no">{money(usd, style)}</span>;
}

/** Under a booking total: when another currency is shown, say what is really charged in USD. */
export function ChargedInUsd({ usd }: { usd: number }) {
  const { code } = useCurrency();
  if (code === "USD") return null;
  return (
    <p className="text-right text-xs text-muted">
      Approximate. You pay {formatExactPrice(usd)} (US dollars).
    </p>
  );
}
