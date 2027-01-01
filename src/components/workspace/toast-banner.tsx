"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  tone: "success" | "error";
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 4500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-4 right-4 z-[70] sm:left-auto sm:right-6 sm:max-w-[400px]"
    >
      <div className="flex items-start gap-3 rounded-[12px] border border-line-strong bg-surface px-4 py-3.5 text-[14px] text-ink elevation-md">
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-critical" strokeWidth={1.7} aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-positive" strokeWidth={1.7} aria-hidden="true" />
        )}
        <p className="flex-1 leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-band hover:text-ink cursor-pointer"
        >
          <X className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
