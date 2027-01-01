import type { CurrencyCode } from "./types";

export interface CurrencyMeta {
  code: CurrencyCode;
  name: string;
  symbol: string;
  locale: string;
  minorDigits: number;
  countryLabel: string;
  defaultRail: "ACH" | "Faster Payments" | "SEPA Instant" | "NIP";
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    locale: "en-US",
    minorDigits: 2,
    countryLabel: "United States",
    defaultRail: "ACH",
  },
  GBP: {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    locale: "en-GB",
    minorDigits: 2,
    countryLabel: "United Kingdom",
    defaultRail: "Faster Payments",
  },
  EUR: {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    locale: "en-IE",
    minorDigits: 2,
    countryLabel: "Eurozone",
    defaultRail: "SEPA Instant",
  },
  NGN: {
    code: "NGN",
    name: "Nigerian Naira",
    symbol: "₦",
    locale: "en-NG",
    minorDigits: 2,
    countryLabel: "Nigeria",
    defaultRail: "NIP",
  },
};

export const CURRENCY_LIST: CurrencyCode[] = ["USD", "GBP", "EUR", "NGN"];

/**
 * Formats integer minor units (cents, pence, kobo) into a localized currency string.
 * Uses the typographic minus sign U+2212 for negative/debit displays.
 */
export function formatMinor(
  amountMinor: number,
  currency: CurrencyCode,
  options?: { signed?: "credit" | "debit" | "auto"; compact?: boolean }
): string {
  const meta = CURRENCIES[currency];
  const isNegative =
    options?.signed === "debit" ? true : options?.signed === "credit" ? false : amountMinor < 0;
  const isPositiveSigned = options?.signed === "credit" && amountMinor > 0;
  const absMinor = Math.abs(Math.trunc(amountMinor));

  if (options?.compact) {
    const whole = absMinor / 100;
    const formatted =
      whole >= 1_000_000
        ? `${(whole / 1_000_000).toFixed(1)}M`
        : whole >= 1_000
          ? `${(whole / 1_000).toFixed(whole >= 100_000 ? 0 : 1)}k`
          : whole.toFixed(0);
    const prefix = isNegative ? "\u2212" : isPositiveSigned ? "+" : "";
    return `${prefix}${meta.symbol}${formatted}`;
  }

  const majorUnits = Math.floor(absMinor / 100);
  const minorUnits = absMinor % 100;
  const groupedMajor = majorUnits.toLocaleString("en-US");
  const minorStr = minorUnits.toString().padStart(2, "0");
  const prefix = isNegative ? "\u2212" : isPositiveSigned ? "+" : "";
  return `${prefix}${meta.symbol}${groupedMajor}.${minorStr}`;
}

/**
 * Parses a decimal string entered by a user into exact integer minor units.
 * Returns null if invalid, negative, or containing more than 2 decimals.
 */
export function parseMajorToMinor(raw: string): number | null {
  const cleaned = raw.replace(/[,\s]/g, "").trim();
  if (!cleaned) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(cleaned)) return null;
  const [wholePart, fracPart = ""] = cleaned.split(".");
  const major = Number(wholePart);
  const minor = Number(fracPart.padEnd(2, "0"));
  if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor)) return null;
  const total = major * 100 + minor;
  if (!Number.isSafeInteger(total)) return null;
  return total;
}

/**
 * Formats an ISO UTC date deterministically (safe for SSR hydration).
 */
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatIsoDateShort(dateIso: string): string {
  const datePart = dateIso.slice(0, 10);
  const parts = datePart.split("-");
  if (parts.length !== 3) return dateIso;
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = SHORT_MONTHS[monthIdx] ?? parts[1];
  return `${day} ${monthName} ${parts[0]}`;
}
