"use client";

import React from "react";
import { formatMinor } from "@/lib/money";
import type { CurrencyCode, Pocket } from "@/lib/types";

interface PocketAllocationRailProps {
  currency: CurrencyCode;
  checkingMinor: number;
  pockets: Pocket[];
  selectedPocketId?: string | null;
  onSelectPocket?: (pocketId: string | null) => void;
}

const SEGMENT_COLOR_MAP: Record<Pocket["colorToken"], string> = {
  accent: "oklch(0.315 0.068 178)",
  secondary: "oklch(0.445 0.095 232)",
  positive: "oklch(0.48 0.105 156)",
  warning: "oklch(0.56 0.11 68)",
};

export function PocketAllocationRail({
  currency,
  checkingMinor,
  pockets,
  selectedPocketId = null,
  onSelectPocket,
}: PocketAllocationRailProps) {
  const relevantPockets = pockets.filter((p) => p.currency === currency);
  const pocketsTotal = relevantPockets.reduce((sum, p) => sum + p.balanceMinor, 0);
  const combinedTotal = Math.max(1, checkingMinor + pocketsTotal);

  const checkingPct = Math.max(12, Math.round((checkingMinor / combinedTotal) * 100));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-[13px] font-medium text-ink-secondary">
            {currency} allocation rail
          </p>
          <p className="mt-0.5 font-sans text-[26px] font-semibold tracking-[-0.03em] text-ink tabular-nums">
            {formatMinor(checkingMinor + pocketsTotal, currency)}
          </p>
        </div>
        <p className="text-[13px] text-ink-muted tabular-nums">
          {formatMinor(checkingMinor, currency)} available to spend · {formatMinor(pocketsTotal, currency)} in Pockets
        </p>
      </div>

      {/* Signature notched proportional allocation rail */}
      <div
        role="group"
        aria-label={`${currency} balance distribution between checking and Pockets`}
        className="flex h-3.5 w-full overflow-hidden rounded-[4px] bg-band gap-[3px] p-[2px]"
      >
        <button
          type="button"
          onClick={() => onSelectPocket?.(null)}
          aria-label={`Everyday checking: ${formatMinor(checkingMinor, currency)}`}
          style={{
            flexGrow: Math.max(1, checkingMinor),
            backgroundColor: "oklch(0.72 0.015 205)",
            opacity: selectedPocketId && selectedPocketId !== "checking" ? 0.45 : 1,
          }}
          className="h-full min-w-[18px] rounded-[2px] transition-opacity duration-150 cursor-pointer"
        />
        {relevantPockets.map((pocket) => {
          const isSelected = selectedPocketId === pocket.id;
          const isDimmed = selectedPocketId !== null && !isSelected;
          return (
            <button
              key={pocket.id}
              type="button"
              onClick={() => onSelectPocket?.(isSelected ? null : pocket.id)}
              aria-label={`${pocket.name}: ${formatMinor(pocket.balanceMinor, currency)}`}
              style={{
                flexGrow: Math.max(1, pocket.balanceMinor),
                backgroundColor: SEGMENT_COLOR_MAP[pocket.colorToken],
                opacity: isDimmed ? 0.4 : 1,
              }}
              className="h-full min-w-[18px] rounded-[2px] transition-opacity duration-150 cursor-pointer"
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-3 text-[13px]">
        <button
          type="button"
          onClick={() => onSelectPocket?.(null)}
          className={`inline-flex items-center gap-2 transition-colors cursor-pointer ${
            selectedPocketId === null ? "font-semibold text-ink" : "text-ink-secondary hover:text-ink"
          }`}
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ backgroundColor: "oklch(0.72 0.015 205)" }}
          />
          <span>Checking</span>
          <span className="tabular-nums text-ink-muted">{checkingPct}%</span>
        </button>

        {relevantPockets.map((pocket) => {
          const pct = Math.round((pocket.balanceMinor / combinedTotal) * 100);
          const isSelected = selectedPocketId === pocket.id;
          return (
            <button
              key={pocket.id}
              type="button"
              onClick={() => onSelectPocket?.(isSelected ? null : pocket.id)}
              className={`inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isSelected ? "font-semibold text-ink" : "text-ink-secondary hover:text-ink"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-[2px]"
                style={{ backgroundColor: SEGMENT_COLOR_MAP[pocket.colorToken] }}
              />
              <span>{pocket.name}</span>
              <span className="tabular-nums text-ink-muted">
                {formatMinor(pocket.balanceMinor, currency)} ({pct}%)
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
