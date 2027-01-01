"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { CURRENCIES, CURRENCY_LIST, formatMinor, parseMajorToMinor } from "@/lib/money";
import type { CurrencyCode, LedgerState, TransferRail } from "@/lib/types";

interface TransferModalProps {
  open: boolean;
  defaultCurrency: CurrencyCode;
  balancesMinor: Record<CurrencyCode, number>;
  onClose: () => void;
  onSuccess: (ledger: LedgerState, message: string) => void;
  onError: (message: string) => void;
}

const RAIL_OPTIONS: TransferRail[] = ["ACH", "Faster Payments", "SEPA Instant", "NIP"];

export function TransferModal({
  open,
  defaultCurrency,
  balancesMinor,
  onClose,
  onSuccess,
  onError,
}: TransferModalProps) {
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [rail, setRail] = useState<TransferRail>(CURRENCIES[defaultCurrency].defaultRail);
  const [recipientName, setRecipientName] = useState("");
  const [recipientAccount, setRecipientAccount] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFromCurrency(defaultCurrency);
      setRail(CURRENCIES[defaultCurrency].defaultRail);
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

  const availableMinor = balancesMinor[fromCurrency];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const amountMinor = parseMajorToMinor(amountInput);
    if (amountMinor === null || amountMinor <= 0) {
      setFormError("Enter a valid transfer amount greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromCurrency,
          recipientName,
          recipientAccount,
          rail,
          amountMinor,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error ?? "Transfer could not be completed.";
        setFormError(msg);
        onError(msg);
      } else {
        setRecipientName("");
        setRecipientAccount("");
        setAmountInput("");
        setNote("");
        onSuccess(
          data.ledger as LedgerState,
          `Sent ${formatMinor(amountMinor, fromCurrency)} to ${recipientName} via ${rail}.`
        );
        onClose();
      }
    } catch {
      const msg = "Network error while sending transfer. Your balance was not changed.";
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
      aria-labelledby="transfer-modal-title"
    >
      <div
        className="fixed inset-0 bg-[oklch(0.205_0.024_195/0.35)] backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[480px] max-h-[92dvh] overflow-y-auto rounded-t-[20px] sm:rounded-[20px] border border-line bg-surface p-6 elevation-md">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <h2 id="transfer-modal-title" className="font-display text-[20px] font-semibold text-ink">
              Send money
            </h2>
            <p className="mt-0.5 text-[13px] text-ink-muted tabular-nums">
              Available: {formatMinor(availableMinor, fromCurrency)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close send money dialog"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tx-currency" className="block text-[13px] font-medium text-ink-secondary">
                Account currency
              </label>
              <select
                id="tx-currency"
                value={fromCurrency}
                onChange={(e) => {
                  const next = e.target.value as CurrencyCode;
                  setFromCurrency(next);
                  setRail(CURRENCIES[next].defaultRail);
                }}
                className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3 text-[16px] text-ink"
              >
                {CURRENCY_LIST.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCIES[code].symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tx-rail" className="block text-[13px] font-medium text-ink-secondary">
                Payment rail
              </label>
              <select
                id="tx-rail"
                value={rail}
                onChange={(e) => setRail(e.target.value as TransferRail)}
                className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3 text-[16px] text-ink"
              >
                {RAIL_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="tx-recipient" className="block text-[13px] font-medium text-ink-secondary">
              Recipient full name
            </label>
            <input
              id="tx-recipient"
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. Folake Balogun"
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
            />
          </div>

          <div>
            <label htmlFor="tx-account" className="block text-[13px] font-medium text-ink-secondary">
              Account, IBAN, or NUBAN number
            </label>
            <input
              id="tx-account"
              type="text"
              required
              value={recipientAccount}
              onChange={(e) => setRecipientAccount(e.target.value)}
              placeholder="e.g. 0123456789 or GB29..."
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink id-mono"
            />
          </div>

          <div>
            <label htmlFor="tx-amount" className="block text-[13px] font-medium text-ink-secondary">
              Amount ({CURRENCIES[fromCurrency].symbol})
            </label>
            <input
              id="tx-amount"
              type="text"
              inputMode="decimal"
              required
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="150.00"
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] font-medium text-ink tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="tx-note" className="block text-[13px] font-medium text-ink-secondary">
              Reference note (optional)
            </label>
            <input
              id="tx-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Rent split or invoice number"
              className="mt-1.5 min-h-[46px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
            />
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
              {submitting ? "Sending..." : "Confirm transfer"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
