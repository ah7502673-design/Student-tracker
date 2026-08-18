"use client";

import * as React from "react";

const CurrencyContext = React.createContext<string>("USD");

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: string;
  children: React.ReactNode;
}) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>;
}

/** Returns the signed-in user's preferred currency code (e.g. "USD"). */
export function useCurrency() {
  return React.useContext(CurrencyContext);
}
