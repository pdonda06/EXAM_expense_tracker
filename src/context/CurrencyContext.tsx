"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";

type CurrencyCode = "USD" | "EUR" | "GBP" | "INR";

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatAmount: (cents: number) => string;
  locale: string;
}

const currencyLocaleMap: Record<CurrencyCode, string> = {
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  INR: "en-IN",
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined
);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("expense_tracker_currency") as CurrencyCode | null;
    if (saved && ["USD", "EUR", "GBP", "INR"].includes(saved)) {
      setCurrencyState(saved);
    }
    setMounted(true);
  }, []);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem("expense_tracker_currency", c);
  }, []);

  const locale = currencyLocaleMap[currency];

  const formatAmount = useCallback(
    (cents: number) => {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency,
      }).format(cents / 100);
    },
    [currency, locale]
  );

  if (!mounted) {
    // Avoid hydration mismatch
    return (
      <CurrencyContext.Provider
        value={{
          currency: "USD",
          setCurrency,
          formatAmount: (cents: number) =>
            new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: "USD",
            }).format(cents / 100),
          locale: "en-US",
        }}
      >
        {children}
      </CurrencyContext.Provider>
    );
  }

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, formatAmount, locale }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
