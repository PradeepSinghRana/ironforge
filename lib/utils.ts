import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STORE = {
  name: "IronForge",
  currency: "INR",
  locale: "en-IN",
  timeZone: "Asia/Kolkata",
  lowStockThreshold: 10,
} as const;

const priceFormatter = new Intl.NumberFormat(STORE.locale, {
  style: "currency",
  currency: STORE.currency,
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat(STORE.locale, {
  style: "currency",
  currency: STORE.currency,
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Prices are stored as integers in the smallest unit (paise / cents). */
export function formatPrice(minorUnits: number) {
  return priceFormatter.format(minorUnits / 100);
}

export function formatCompactPrice(minorUnits: number) {
  return compactFormatter.format(minorUnits / 100);
}
