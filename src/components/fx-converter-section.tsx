"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeftRight, Check, Info } from "lucide-react";
import { CURRENCIES, CURRENCY_LIST, formatMinor, parseMajorToMinor } from "@/lib/money";
import { computeFxQuote } from "@/lib/fx";
import { PLAN_HEADERS, PLAN_ROWS } from "@/lib/catalog";
import type { CurrencyCode, FxQuoteResult } from "@/lib/types";

export function FxConverterSection() {
  const [from, setFrom] = useState<CurrencyCode>("USD");
  const [to, setTo] = useState<CurrencyCode>("NGN");
  const [amountInput, setAmountInput] = useState("1000");
  const [quote, setQuote] = useState<FxQuoteResult>(() =>
    computeFxQuote("USD", "NGN", 100000)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const minor = parseMajorToMinor(amountInput);
    if (minor === null || minor <= 0) {
      setError("Enter a positive amount with up to two decimal places.");
      return;
    }
    setError(null);

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/fx/quote?from=${from}&to=${to}&amountMinor=${minor}`,
          { signal: controller.signal }
        );
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Could not fetch an exchange quote.");
        } else {
          setQuote(json as FxQuoteResult);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to reach the quote service. Showing the last rate.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [from, to, amountInput]);

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <section id="rates" className="border-t border-line bg-band/55 py-18 md:py-24">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="max-w-[56ch]">
          <h2 className="font-display text-[clamp(1.65rem,1.25rem+1.5vw,2.45rem)] font-semibold leading-[1.12] tracking-[-0.028em] text-ink">
            Mid-market exchange rates and plain pricing
          </h2>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-secondary">
            See the exact fee before you move money across USD, GBP, EUR, or NGN. Compare every account tier side by side.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Interactive FX Converter (secondary tool band) */}
          <div className="rounded-[20px] border border-line bg-surface p-6 md:p-7 elevation-sm lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink">
                Conversion calculator
              </h3>
              <span className="text-[12px] font-medium text-ink-muted">
                {loading ? "Updating quote..." : "Indicative mid-market"}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="fx-amount" className="block text-[13px] font-medium text-ink-secondary">
                  You send
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-[12px] border border-line-strong bg-canvas px-3.5 py-2 focus-within:border-accent">
                  <span className="text-[16px] font-medium text-ink-muted">
                    {CURRENCIES[from].symbol}
                  </span>
                  <input
                    id="fx-amount"
                    type="text"
                    inputMode="decimal"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    aria-invalid={error !== null}
                    className="w-full min-h-[40px] bg-transparent text-[18px] font-semibold text-ink tabular-nums outline-none"
                    placeholder="1000"
                  />
                  <select
                    aria-label="Source currency"
                    value={from}
                    onChange={(e) => setFrom(e.target.value as CurrencyCode)}
                    className="min-h-[40px] rounded-[8px] border border-line bg-surface px-2.5 text-[14px] font-semibold text-ink cursor-pointer"
                  >
                    {CURRENCY_LIST.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
                {error && (
                  <p className="mt-1.5 text-[13px] text-critical">{error}</p>
                )}
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="text-[13px] text-ink-secondary tabular-nums">
                  1 {from} = <span className="font-semibold text-ink">{quote.rateDisplay} {to}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap currencies"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-canvas text-ink transition-colors hover:bg-band cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>

              <div className="divide-y divide-line border-t border-b border-line text-[14px]">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-secondary">
                    Alder fee ({(quote.feeRateBps / 100).toFixed(2)}%)
                  </span>
                  <span className="font-medium text-ink tabular-nums">
                    {formatMinor(quote.feeMinor, from)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-secondary">Converted amount</span>
                  <span className="font-medium text-ink tabular-nums">
                    {formatMinor(quote.convertedNetMinor, from)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-secondary">Delivery estimate</span>
                  <span className="text-right text-[13px] font-medium text-ink">
                    {quote.settlementLabel}
                  </span>
                </div>
              </div>

              <div className="pt-1" aria-live="polite">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-ink-secondary">
                    Recipient gets
                  </span>
                  <select
                    aria-label="Destination currency"
                    value={to}
                    onChange={(e) => setTo(e.target.value as CurrencyCode)}
                    className="min-h-[38px] rounded-[8px] border border-line bg-canvas px-2.5 text-[14px] font-semibold text-ink cursor-pointer"
                  >
                    {CURRENCY_LIST.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 font-sans text-[clamp(1.7rem,1.4rem+0.9vw,2.15rem)] font-semibold tracking-[-0.03em] text-ink tabular-nums">
                  {formatMinor(quote.recipientReceivesMinor, to)}
                </p>
                {from !== to && quote.estimatedSavingsMinor > 0 && (
                  <p className="mt-2 inline-flex items-start gap-1.5 text-[13px] text-positive">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                    <span className="tabular-nums">
                      Saves about {formatMinor(quote.estimatedSavingsMinor, to)} vs a typical 3.5% bank markup
                    </span>
                  </p>
                )}
              </div>

              <p className="flex items-start gap-1.5 pt-2 text-[12px] text-ink-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>Illustrative sample rates from our server quote engine. No weekend surcharge on Standard transfers shown here.</span>
              </p>
            </div>
          </div>

          {/* Clean typographic Account Plans & Fee Schedule Table */}
          <div className="lg:col-span-7">
            <p className="mb-2 text-[12px] text-ink-muted sm:hidden">
              Swipe horizontally to compare Plus and Metal tiers.
            </p>
            <div className="ledger-scroll overflow-x-auto rounded-[20px] border border-line bg-surface elevation-sm">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-5 pl-6 pr-4 align-bottom text-[13px] font-medium text-ink-muted">
                      Plan features
                    </th>
                    {PLAN_HEADERS.map((plan) => (
                      <th
                        key={plan.id}
                        className={`py-5 px-4 text-right align-bottom ${
                          plan.id === "plus" ? "bg-accent-soft/45" : ""
                        }`}
                      >
                        <p className="font-display text-[17px] font-semibold text-ink">
                          {plan.name}
                        </p>
                        <p className="mt-0.5 text-[14px] font-semibold text-accent tabular-nums">
                          {plan.price}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-[14px]">
                  {PLAN_ROWS.map((row) => (
                    <tr key={row.label} className="hover:bg-band/35 transition-colors">
                      <td className="py-3.5 pl-6 pr-4 font-medium text-ink">
                        {row.label}
                      </td>
                      <td className="py-3.5 px-4 text-right text-ink-secondary tabular-nums">
                        {row.standard}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-ink tabular-nums bg-accent-soft/45">
                        {row.plus}
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-right text-ink-secondary tabular-nums">
                        {row.metal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[13px] text-ink-muted">
              No hidden monthly maintenance conditions, minimum balance penalties, or inbound local-rail fees.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
