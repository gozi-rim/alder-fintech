"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ArrowDownLeft, ArrowUpRight, Copy } from "lucide-react";
import { formatIsoDateShort, formatMinor } from "@/lib/money";
import type { TransactionRecord } from "@/lib/types";

interface TransactionDrawerProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
  onCopyReference: (reference: string) => void;
}

export function TransactionDrawer({
  transaction,
  onClose,
  onCopyReference,
}: TransactionDrawerProps) {
  useEffect(() => {
    if (!transaction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [transaction, onClose]);

  if (!transaction || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-drawer-title"
    >
      <div
        className="fixed inset-0 bg-[oklch(0.205_0.024_195/0.32)] backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-[100dvh] w-full max-w-[440px] flex-col border-l border-line bg-surface elevation-md">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id="tx-drawer-title" className="font-display text-[18px] font-semibold text-ink">
            Transaction receipt
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction receipt"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-band hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex items-center gap-2 text-[13px] font-medium text-ink-secondary">
            {transaction.direction === "credit" ? (
              <ArrowDownLeft className="h-4 w-4 text-positive" strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.7} aria-hidden="true" />
            )}
            <span>{transaction.direction === "credit" ? "Incoming funds" : "Outgoing payment"}</span>
            <span>·</span>
            <span className={transaction.status === "Pending" ? "text-warning" : "text-positive"}>
              {transaction.status}
            </span>
          </div>

          <p className="mt-3 font-sans text-[34px] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
            {formatMinor(transaction.amountMinor, transaction.currency, {
              signed: transaction.direction,
            })}
          </p>
          <p className="mt-2 text-[17px] font-medium text-ink">{transaction.merchant}</p>
          <p className="mt-0.5 text-[14px] text-ink-muted">
            {formatIsoDateShort(transaction.dateIso)} · {transaction.category}
          </p>

          <dl className="mt-8 divide-y divide-line border-t border-b border-line text-[14px]">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-secondary">Reference</dt>
              <dd className="flex items-center gap-2">
                <span className="id-mono text-[13px] text-ink">{transaction.reference}</span>
                <button
                  type="button"
                  onClick={() => onCopyReference(transaction.reference)}
                  aria-label={`Copy reference ${transaction.reference}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary hover:bg-band hover:text-ink cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-secondary">Settlement rail</dt>
              <dd className="font-medium text-ink text-right">{transaction.rail}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-secondary">Account or card ending</dt>
              <dd className="id-mono text-[13px] text-ink">{transaction.accountEnding}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-secondary">Currency</dt>
              <dd className="font-medium text-ink">{transaction.currency}</dd>
            </div>
            <div className="py-3.5">
              <dt className="text-ink-secondary">Note</dt>
              <dd className="mt-1 text-ink leading-relaxed">{transaction.note || "No memo added"}</dd>
            </div>
          </dl>
        </div>

        <div className="border-t border-line px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] w-full rounded-full border border-line-strong bg-canvas text-[14px] font-medium text-ink transition-colors hover:bg-band cursor-pointer"
          >
            Done
          </button>
        </div>
      </aside>
    </div>,
    document.body
  );
}
