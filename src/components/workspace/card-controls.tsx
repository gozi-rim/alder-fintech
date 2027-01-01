"use client";

import React, { useState } from "react";
import { Lock, Unlock, Minus, Plus } from "lucide-react";
import { formatMinor } from "@/lib/money";
import type { AccountCard, LedgerState } from "@/lib/types";

interface CardControlsProps {
  cards: AccountCard[];
  onUpdated: (ledger: LedgerState, message: string) => void;
  onError: (message: string) => void;
}

export function CardControls({ cards, onUpdated, onError }: CardControlsProps) {
  const [selectedId, setSelectedId] = useState(cards[0]?.id ?? "");
  const [saving, setSaving] = useState(false);

  const active = cards.find((c) => c.id === selectedId) ?? cards[0];
  if (!active) return null;

  const spendPct = Math.min(
    100,
    Math.round((active.spentThisMonthMinor / Math.max(1, active.monthlyLimitMinor)) * 100)
  );

  const updateCard = async (
    patch: Partial<Pick<AccountCard, "frozen" | "onlinePayments" | "contactless" | "international" | "monthlyLimitMinor">>,
    successMessage: string
  ) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/cards/${active.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data.error ?? "Could not save card control.");
      } else {
        onUpdated(data.ledger as LedgerState, successMessage);
      }
    } catch {
      onError("Network error while saving card control.");
    } finally {
      setSaving(false);
    }
  };

  const stepAmountMinor = 25000; // $250 / £250 step increment

  const isSilver = active.finish === "mineral-silver";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {cards.map((card) => {
          const isSelected = card.id === active.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelectedId(card.id)}
              className={`min-h-[40px] rounded-full border px-4 text-[13px] font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-line-strong bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {card.label} · {card.lastFour}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <div
            className={`relative aspect-[1.586/1] w-full max-w-[380px] rounded-[16px] p-6 transition-all duration-200 elevation-md ${
              active.frozen ? "opacity-60 saturate-50" : ""
            } ${isSilver ? "text-ink" : "text-[oklch(0.96_0.006_190)]"}`}
            style={{
              background: isSilver
                ? "linear-gradient(145deg, oklch(0.90 0.008 215) 0%, oklch(0.79 0.012 215) 100%)"
                : "linear-gradient(145deg, oklch(0.28 0.055 182) 0%, oklch(0.195 0.032 195) 100%)",
            }}
          >
            <div className="flex items-start justify-between">
              <span className="text-[14px] font-semibold tracking-[-0.01em]">Alder</span>
              <span className="text-[12px] font-medium">
                {active.frozen ? "Frozen" : active.kind === "physical" ? "Physical" : "Virtual"}
              </span>
            </div>

            <div
              className={`mt-10 h-7 w-9 rounded-[5px] border ${
                isSilver
                  ? "border-ink/25 bg-ink/10"
                  : "border-[oklch(0.88_0.015_195/0.35)] bg-[oklch(0.88_0.015_195/0.14)]"
              }`}
            />

            <div className="pt-8 flex items-end justify-between">
              <div>
                <p className="id-mono text-[14px] tracking-[0.06em]">
                  •••• {active.lastFour}
                </p>
                <p className="mt-0.5 text-[12px] opacity-80">{active.label}</p>
              </div>
              <p className="id-mono text-[12px] opacity-85">{active.expiry}</p>
            </div>
          </div>

          <div className="mt-5 max-w-[380px]">
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                updateCard(
                  { frozen: !active.frozen },
                  active.frozen
                    ? `${active.label} (··· ${active.lastFour}) is active again.`
                    : `${active.label} (··· ${active.lastFour}) is frozen.`
                )
              }
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 text-[14px] font-medium text-ink transition-colors hover:bg-band disabled:opacity-60 cursor-pointer"
            >
              {active.frozen ? (
                <>
                  <Unlock className="h-4 w-4 text-positive" strokeWidth={1.7} aria-hidden="true" />
                  <span>Unfreeze card</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-critical" strokeWidth={1.7} aria-hidden="true" />
                  <span>Freeze card</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 divide-y divide-line border-t border-b border-line">
          <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[15px] font-semibold text-ink">Monthly spending limit</p>
              <p className="mt-0.5 text-[13px] text-ink-secondary tabular-nums">
                {formatMinor(active.spentThisMonthMinor, active.currency)} spent of {formatMinor(active.monthlyLimitMinor, active.currency)} ({spendPct}%)
              </p>
              <div className="mt-2 h-1.5 w-full sm:w-[220px] overflow-hidden rounded-full bg-band">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-200"
                  style={{ width: `${spendPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving || active.monthlyLimitMinor <= 50000}
                aria-label="Decrease monthly card limit"
                onClick={() =>
                  updateCard(
                    { monthlyLimitMinor: Math.max(50000, active.monthlyLimitMinor - stepAmountMinor) },
                    `Monthly limit updated to ${formatMinor(Math.max(50000, active.monthlyLimitMinor - stepAmountMinor), active.currency)}.`
                  )
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink hover:bg-band disabled:opacity-45 cursor-pointer"
              >
                <Minus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              </button>
              <span className="min-w-[96px] text-center text-[14px] font-semibold text-ink tabular-nums">
                {formatMinor(active.monthlyLimitMinor, active.currency)}
              </span>
              <button
                type="button"
                disabled={saving}
                aria-label="Increase monthly card limit"
                onClick={() =>
                  updateCard(
                    { monthlyLimitMinor: active.monthlyLimitMinor + stepAmountMinor },
                    `Monthly limit updated to ${formatMinor(active.monthlyLimitMinor + stepAmountMinor, active.currency)}.`
                  )
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink hover:bg-band disabled:opacity-45 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
          </div>

          {(
            [
              {
                key: "onlinePayments",
                title: "Online payments",
                desc: "Allow card-not-present checkouts and recurring subscriptions.",
                checked: active.onlinePayments,
              },
              {
                key: "contactless",
                title: "Contactless tapping",
                desc: "Allow tap-to-pay at physical terminals and transit gates.",
                checked: active.contactless,
              },
              {
                key: "international",
                title: "International spending",
                desc: "Allow transactions settled in foreign currencies abroad.",
                checked: active.international,
              },
            ] as const
          ).map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-[15px] font-medium text-ink">{item.title}</p>
                <p className="text-[13px] text-ink-secondary">{item.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={item.checked}
                aria-label={item.title}
                disabled={saving}
                onClick={() =>
                  updateCard(
                    { [item.key]: !item.checked },
                    `${item.title} ${!item.checked ? "enabled" : "paused"} for ··· ${active.lastFour}.`
                  )
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                  item.checked ? "bg-accent" : "bg-line-strong"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 rounded-full bg-surface transition-transform elevation-sm ${
                    item.checked ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
