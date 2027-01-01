import type { CurrencyCode, FxQuoteResult } from "./types";

/**
 * Illustrative mid-market rates relative to 1 USD, stored scaled by 10,000
 * so all cross-rate conversions run strictly with integer BigInt arithmetic.
 */
const USD_UNIT_SCALED_10K: Record<CurrencyCode, bigint> = {
  USD: BigInt(10000),
  GBP: BigInt(7840),
  EUR: BigInt(9180),
  NGN: BigInt(15400000),
};

const FEE_BPS = BigInt(35); // 0.35% flat conversion fee
const TYPICAL_BANK_SPREAD_BPS = BigInt(350); // 3.50% typical bank markup comparison
const BPS_DENOM = BigInt(10000);
const RATE_SCALE = BigInt(1000000); // 1e6 fixed precision for cross rates

export const RAIL_SETTLEMENT_MAP: Record<CurrencyCode, string> = {
  USD: "Same business day via ACH",
  GBP: "Under 30 seconds via Faster Payments",
  EUR: "Under 30 seconds via SEPA Instant",
  NGN: "Instant via NIP Bank Transfer",
};

function divRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
  return (numerator + denominator / BigInt(2)) / denominator;
}

export function getRateDisplay(from: CurrencyCode, to: CurrencyCode): {
  rateScaled: number;
  rateDisplay: string;
} {
  if (from === to) {
    return { rateScaled: 1_000_000, rateDisplay: "1.0000" };
  }
  const fromUnit = USD_UNIT_SCALED_10K[from];
  const toUnit = USD_UNIT_SCALED_10K[to];
  const scaled = divRoundHalfUp(toUnit * RATE_SCALE, fromUnit);
  const whole = scaled / RATE_SCALE;
  const frac = scaled % RATE_SCALE;
  const fracFull = frac.toString().padStart(6, "0");
  const decimals = whole >= BigInt(100) ? 2 : 4;
  const roundedFrac =
    decimals === 2
      ? divRoundHalfUp(frac, BigInt(10000)).toString().padStart(2, "0")
      : divRoundHalfUp(frac, BigInt(100)).toString().padStart(4, "0");
  // Handle carry if rounding hits 100 or 10000
  const maxFrac = decimals === 2 ? "100" : "10000";
  if (roundedFrac === maxFrac) {
    return {
      rateScaled: Number(scaled),
      rateDisplay: `${(whole + BigInt(1)).toLocaleString("en-US")}.${"0".repeat(decimals)}`,
    };
  }
  if (fracFull.length === 6) {
    return {
      rateScaled: Number(scaled),
      rateDisplay: `${Number(whole).toLocaleString("en-US")}.${roundedFrac}`,
    };
  }
  return {
    rateScaled: Number(scaled),
    rateDisplay: `${Number(whole).toLocaleString("en-US")}.${roundedFrac}`,
  };
}

export function computeFxQuote(
  from: CurrencyCode,
  to: CurrencyCode,
  amountMinor: number
): FxQuoteResult {
  const safeMinor = Math.max(0, Math.trunc(amountMinor));
  const amountBig = BigInt(safeMinor);

  if (from === to) {
    return {
      from,
      to,
      amountMinor: safeMinor,
      rateDisplay: "1.0000",
      rateScaled: 1_000_000,
      feeMinor: 0,
      feeRateBps: 0,
      convertedNetMinor: safeMinor,
      recipientReceivesMinor: safeMinor,
      typicalBankMarkupMinor: 0,
      estimatedSavingsMinor: 0,
      settlementLabel: RAIL_SETTLEMENT_MAP[to],
    };
  }

  const feeBig = divRoundHalfUp(amountBig * FEE_BPS, BPS_DENOM);
  const netSourceBig = amountBig > feeBig ? amountBig - feeBig : BigInt(0);

  const fromUnit = USD_UNIT_SCALED_10K[from];
  const toUnit = USD_UNIT_SCALED_10K[to];
  const { rateScaled, rateDisplay } = getRateDisplay(from, to);

  // Convert net minor units directly using BigInt ratio
  const recipientMinorBig = divRoundHalfUp(netSourceBig * toUnit, fromUnit);

  // Gross converted at mid-market vs typical 3.50% bank markup (in destination minor units)
  const bankMarkupSourceBig = divRoundHalfUp(amountBig * TYPICAL_BANK_SPREAD_BPS, BPS_DENOM);
  const bankMarkupDestBig = divRoundHalfUp(bankMarkupSourceBig * toUnit, fromUnit);
  const alderFeeDestBig = divRoundHalfUp(feeBig * toUnit, fromUnit);
  const savingsDestBig =
    bankMarkupDestBig > alderFeeDestBig ? bankMarkupDestBig - alderFeeDestBig : BigInt(0);

  return {
    from,
    to,
    amountMinor: safeMinor,
    rateDisplay,
    rateScaled,
    feeMinor: Number(feeBig),
    feeRateBps: Number(FEE_BPS),
    convertedNetMinor: Number(netSourceBig),
    recipientReceivesMinor: Number(recipientMinorBig),
    typicalBankMarkupMinor: Number(bankMarkupDestBig),
    estimatedSavingsMinor: Number(savingsDestBig),
    settlementLabel: RAIL_SETTLEMENT_MAP[to],
  };
}
