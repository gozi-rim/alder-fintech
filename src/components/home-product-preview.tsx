"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ArrowDownLeft, Lock, Unlock, ShieldCheck } from "lucide-react";
import { CashflowChart } from "./cashflow-chart";
import { PocketAllocationRail } from "./pocket-allocation-rail";
import { CURRENCY_LIST, formatIsoDateShort, formatMinor } from "@/lib/money";
import type { CurrencyCode, LedgerState } from "@/lib/types";

interface HomeProductPreviewProps {
  ledger: LedgerState;
}

type PreviewTab = "cashflow" | "pockets" | "cards" | "transfers";

const TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: "cashflow", label: "Cashflow" },
  { id: "pockets", label: "Pockets" },
  { id: "cards", label: "Cards" },
  { id: "transfers", label: "Transfers" },
];

export function HomeProductPreview({ ledger }: HomeProductPreviewProps) {
  const [activeTab, setActiveTab] = useState<PreviewTab>("cashflow");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [previewFrozen, setPreviewFrozen] = useState(ledger.cards[0]?.frozen ?? false);
  const [selectedPocketId, setSelectedPocketId] = useState<string | null>(null);

  const visibleTx = ledger.transactions
    .filter((tx) => tx.currency === currency)
    .slice(0, 5);

  const mainCard = ledger.cards[0];

  return (
    <section id="accounts" className="py-18 md:py-24 border-t border-line bg-surface">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[56ch]">
            <h2 className="font-display text-[clamp(1.65rem,1.25rem+1.5vw,2.45rem)] font-semibold leading-[1.12] tracking-[-0.028em] text-ink">
              One calm workspace for spending, reserves, and cards
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-secondary">
              Switch currencies to inspect six-month cashflow, ring-fenced Pockets, instant card controls, and settled local-rail transfers.
            </p>
          </div>

          <Link
            href={`/app?currency=${currency}`}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start text-[14px] font-semibold text-accent transition-colors hover:text-accent-hover md:self-auto"
          >
            <span>Open full interactive app</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </div>

        {/* Clean product UI stage */}
        <div className="mt-10 overflow-hidden rounded-[20px] border border-line bg-canvas elevation-sm">
          {/* Top toolbar */}
          <div className="flex flex-col gap-4 border-b border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
            <div role="tablist" aria-label="Workspace preview views" className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative min-h-[38px] sm:min-h-[40px] shrink-0 rounded-full px-3 sm:px-4 text-[13px] sm:text-[14px] font-medium transition-colors cursor-pointer ${
                      isActive ? "text-ink" : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="preview-active-tab"
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 rounded-full bg-accent-soft"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 rounded-full border border-line bg-canvas p-1 self-start sm:self-auto">
              {CURRENCY_LIST.map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCurrency(code);
                      setSelectedPocketId(null);
                    }}
                    className={`min-h-[34px] rounded-full px-3 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-accent text-accent-fg"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 md:p-8 panel-enter" key={`${activeTab}-${currency}`}>
            {activeTab === "cashflow" && (
              <div className="space-y-8">
                <PocketAllocationRail
                  currency={currency}
                  checkingMinor={ledger.balancesMinor[currency]}
                  pockets={ledger.pockets}
                  selectedPocketId={selectedPocketId}
                  onSelectPocket={setSelectedPocketId}
                />
                <div className="border-t border-line pt-7">
                  <CashflowChart
                    currency={currency}
                    data={ledger.cashflowByCurrency[currency]}
                    height={280}
                  />
                </div>
              </div>
            )}

            {activeTab === "pockets" && (
              <div className="space-y-6">
                <PocketAllocationRail
                  currency={currency}
                  checkingMinor={ledger.balancesMinor[currency]}
                  pockets={ledger.pockets}
                  selectedPocketId={selectedPocketId}
                  onSelectPocket={setSelectedPocketId}
                />
                <div className="divide-y divide-line border-t border-line">
                  {ledger.pockets.map((pocket) => {
                    const pct = Math.min(100, Math.round((pocket.balanceMinor / Math.max(1, pocket.targetMinor)) * 100));
                    return (
                      <div
                        key={pocket.id}
                        className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold text-ink">
                            {pocket.name}
                          </p>
                          <p className="mt-0.5 text-[13px] text-ink-secondary">
                            {pocket.currency} · {pocket.autoRule}
                          </p>
                        </div>

                        <div className="w-full sm:w-[280px]">
                          <div className="flex items-baseline justify-between text-[13px] tabular-nums">
                            <span className="font-semibold text-ink">
                              {formatMinor(pocket.balanceMinor, pocket.currency)}
                            </span>
                            <span className="text-ink-muted">
                              of {formatMinor(pocket.targetMinor, pocket.currency)} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-band">
                            <div
                              className="h-full rounded-full bg-accent transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "cards" && mainCard && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
                <div className="md:col-span-5">
                  <div
                    className={`relative aspect-[1.586/1] w-full max-w-[380px] rounded-[16px] p-6 text-[oklch(0.96_0.006_190)] transition-all duration-200 elevation-md ${
                      previewFrozen ? "opacity-65 saturate-50" : ""
                    }`}
                    style={{
                      background:
                        "linear-gradient(145deg, oklch(0.28 0.055 182) 0%, oklch(0.195 0.032 195) 100%)",
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-[14px] font-medium tracking-[-0.01em] text-[oklch(0.92_0.012_185)]">
                        Alder
                      </span>
                      <span className="text-[12px] font-medium text-[oklch(0.84_0.014_195)]">
                        {previewFrozen ? "Frozen" : "Active"}
                      </span>
                    </div>

                    <div className="mt-10 h-7 w-9 rounded-[5px] border border-[oklch(0.88_0.015_195/0.35)] bg-[oklch(0.88_0.015_195/0.14)]" />

                    <div className="mt-auto pt-8 flex items-end justify-between">
                      <div>
                        <p className="id-mono text-[14px] tracking-[0.06em] text-[oklch(0.92_0.012_185)]">
                          •••• {mainCard.lastFour}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[oklch(0.80_0.014_195)]">
                          {mainCard.label}
                        </p>
                      </div>
                      <p className="id-mono text-[12px] text-[oklch(0.84_0.014_195)]">
                        {mainCard.expiry}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-5">
                  <div>
                    <h3 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ink">
                      Card controls respond in real time
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-ink-secondary">
                      Freeze a card while searching for it, disable online checkouts, or adjust monthly spend ceilings without calling support.
                    </p>
                  </div>

                  <div className="divide-y divide-line border-t border-b border-line text-[14px]">
                    <div className="flex items-center justify-between py-3.5">
                      <span className="text-ink-secondary">Status</span>
                      <span className={`font-semibold ${previewFrozen ? "text-critical" : "text-positive"}`}>
                        {previewFrozen ? "Temporarily frozen" : "Ready for spending"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-3.5 tabular-nums">
                      <span className="text-ink-secondary">Spent this month</span>
                      <span className="font-medium text-ink">
                        {formatMinor(mainCard.spentThisMonthMinor, mainCard.currency)} of {formatMinor(mainCard.monthlyLimitMinor, mainCard.currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-3.5">
                      <span className="text-ink-secondary">Security rule</span>
                      <span className="inline-flex items-center gap-1.5 text-ink font-medium">
                        <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.6} aria-hidden="true" />
                        Numberless physical plate
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewFrozen((f) => !f)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-strong bg-surface px-5 text-[14px] font-medium text-ink transition-colors hover:bg-band cursor-pointer"
                    >
                      {previewFrozen ? (
                        <>
                          <Unlock className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          <span>Unfreeze preview card</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          <span>Freeze preview card</span>
                        </>
                      )}
                    </button>
                    <Link
                      href="/app?tab=cards"
                      className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-[14px] font-medium text-accent hover:text-accent-hover"
                    >
                      <span>Manage persisted controls</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "transfers" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-semibold text-ink">
                      Recent {currency} ledger entries
                    </p>
                    <p className="text-[13px] text-ink-muted">
                      Routing: {ledger.accountDetails[currency].label} · <span className="id-mono">{ledger.accountDetails[currency].routingOrSort}</span>
                    </p>
                  </div>
                  <Link
                    href={`/app?currency=${currency}`}
                    className="text-[13px] font-semibold text-accent hover:text-accent-hover"
                  >
                    Send a transfer
                  </Link>
                </div>

                <div className="ledger-scroll overflow-x-auto border-t border-line">
                  <table className="w-full min-w-[600px] text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-line text-[13px] text-ink-muted">
                        <th className="py-3 pr-4 font-medium">Counterparty</th>
                        <th className="py-3 px-4 font-medium">Rail</th>
                        <th className="py-3 px-4 font-medium">Date</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 pl-4 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {visibleTx.map((tx) => (
                        <tr key={tx.id} className="transition-colors hover:bg-band/45">
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-2.5">
                              {tx.direction === "credit" ? (
                                <ArrowDownLeft className="h-4 w-4 shrink-0 text-positive" strokeWidth={1.6} aria-hidden="true" />
                              ) : (
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.6} aria-hidden="true" />
                              )}
                              <div>
                                <p className="font-medium text-ink">{tx.merchant}</p>
                                <p className="text-[12px] text-ink-muted">{tx.category}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-ink-secondary">{tx.rail}</td>
                          <td className="py-3.5 px-4 text-ink-secondary tabular-nums">
                            {formatIsoDateShort(tx.dateIso)}
                          </td>
                          <td className={`py-3.5 px-4 font-medium ${tx.status === "Pending" ? "text-warning" : "text-positive"}`}>
                            {tx.status}
                          </td>
                          <td
                            className={`py-3.5 pl-4 text-right font-semibold tabular-nums ${
                              tx.direction === "credit" ? "text-positive" : "text-ink"
                            }`}
                          >
                            {formatMinor(tx.amountMinor, tx.currency, {
                              signed: tx.direction,
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
