"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { CURRENCIES, CURRENCY_LIST, formatMinor, parseMajorToMinor } from "@/lib/money";
import type { CurrencyCode, LedgerState } from "@/lib/types";

interface PocketModalProps {
  open: boolean;
  defaultCurrency: CurrencyCode;
  balancesMinor: Record<CurrencyCode, number>;
  onClose: () => void;
  onSuccess: (ledger: LedgerState, message: string) => void;
  onError: (message: string) => void;
}

export function PocketModal({
  open,
  defaultCurrency,
  balancesMinor,
  onClose,
  onSuccess,
  onError,
}: PocketModalProps) {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [targetInput, setTargetInput] = useState("1000");
  const [depositInput, setDepositInput] = useState("100");
  const [autoRule, setAutoRule] = useState("Manual deposits");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCurrency(defaultCurrency);
      setFormError(null);
    }
  }, [open, defaultCurrency]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const targetMinor = parseMajorToMinor(targetInput);
    const depositMinor = depositInput.trim() === "" ? 0 : parseMajorToMinor(depositInput);

    if (targetMinor === null || targetMinor <= 0) {
      setFormError("Enter a goal target greater than zero.");
      return;
    }
    if (depositMinor === null || depositMinor < 0) {
      setFormError("Enter a valid opening deposit or leave it at 0.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/pockets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          currency,
          targetMinor,
          initialDepositMinor: depositMinor,
          autoRule,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error ?? "Unable to create Pocket.";
        setFormError(msg);
        onError(msg);
      } else {
        setName("");
        setTargetInput("1000");
        setDepositInput("0");
        onSuccess(
          data.ledger as LedgerState,
          `Created "${data.pocket.name}" Pocket with ${formatMinor(depositMinor, currency)}.`
        );
        onClose();
      }
    } catch {
      const msg = "Network error while creating Pocket.";
      setFormError(msg);
      onError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pocket-modal-title"
    >
      <div
        className="fixed inset-0 bg-[oklch(0.205_0.024_195/0.35)] backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-[460px] max-h-[92dvh] overflow-y-auto rounded-t-[20px] sm:rounded-[20px] border border-line bg-surface p-6 elevation-md">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <h2 id="pocket-modal-title" className="font-display text-[20px] font-semibold text-ink">
              Create a Pocket
            </h2>
            <p className="mt-0.5 text-[13px] text-ink-muted tabular-nums">
              Available in {currency}: {formatMinor(balancesMinor[currency], currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create Pocket dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary hover:bg-band hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {formError && (
            <div className="rounded-[10px] border border-critical/40 bg-canvas px-3.5 py-2.5 text-[13px] text-critical">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="pkt-name" className="block text-[13px] font-medium text-ink-secondary">
              Pocket name
            </label>
            <input
              id="pkt-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Home Appliance Fund"
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
            />
          </div>

          <div>
            <label htmlFor="pkt-currency" className="block text-[13px] font-medium text-ink-secondary">
              Currency
            </label>
            <select
              id="pkt-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3 text-[16px] text-ink"
            >
              {CURRENCY_LIST.map((code) => (
                <option key={code} value={code}>
                  {code} ({CURRENCIES[code].name})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pkt-target" className="block text-[13px] font-medium text-ink-secondary">
                Goal target ({CURRENCIES[currency].symbol})
              </label>
              <input
                id="pkt-target"
                type="text"
                inputMode="decimal"
                required
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pkt-deposit" className="block text-[13px] font-medium text-ink-secondary">
                Opening move ({CURRENCIES[currency].symbol})
              </label>
              <input
                id="pkt-deposit"
                type="text"
                inputMode="decimal"
                value={depositInput}
                onChange={(e) => setDepositInput(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pkt-rule" className="block text-[13px] font-medium text-ink-secondary">
              Contribution rule
            </label>
            <select
              id="pkt-rule"
              value={autoRule}
              onChange={(e) => setAutoRule(e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3 text-[16px] text-ink"
            >
              <option value="Manual deposits">Manual deposits</option>
              <option value="Card round-ups enabled">Card round-ups enabled</option>
              <option value="Weekly standing transfer">Weekly standing transfer</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-full border border-line-strong bg-canvas px-5 text-[14px] font-medium text-ink hover:bg-band cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] rounded-full bg-accent px-6 text-[14px] font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Creating..." : "Create Pocket"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
