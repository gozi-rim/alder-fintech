"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CARD_FINISHES } from "@/lib/catalog";
import { CURRENCIES, CURRENCY_LIST } from "@/lib/money";
import type { AccountApplication, CardFinish, CurrencyCode } from "@/lib/types";

interface OpenAccountFormProps {
  initialCard: CardFinish;
}

const COUNTRIES = [
  "Nigeria",
  "United Kingdom",
  "United States",
  "Germany",
  "Ireland",
  "Portugal",
  "Netherlands",
  "Canada",
];

export function OpenAccountForm({ initialCard }: OpenAccountFormProps) {
  const [accountType, setAccountType] = useState<"personal" | "joint">("personal");
  const [primaryCurrency, setPrimaryCurrency] = useState<CurrencyCode>("USD");
  const [cardFinish, setCardFinish] = useState<CardFinish>(initialCard);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [created, setCreated] = useState<AccountApplication | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType,
          fullName,
          email,
          country,
          primaryCurrency,
          cardFinish,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "Please check the highlighted fields.");
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
      } else {
        setCreated(data.application as AccountApplication);
      }
    } catch {
      setFormError("Unable to submit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    const chosenCard = CARD_FINISHES.find((c) => c.id === created.cardFinish) ?? CARD_FINISHES[0];
    return (
      <div className="rounded-[20px] border border-line bg-surface p-7 md:p-9 elevation-sm panel-enter">
        <div className="flex items-center gap-2.5 text-positive">
          <CheckCircle2 className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
          <span className="text-[14px] font-semibold">Application saved</span>
        </div>

        <h2 className="mt-4 font-display text-[26px] font-semibold tracking-[-0.025em] text-ink">
          Welcome to Alder, {created.fullName}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-secondary">
          Your {created.accountType} account application has been recorded in this demo workspace. You can explore the live multi-currency ledger right away.
        </p>

        <dl className="mt-7 divide-y divide-line border-t border-b border-line text-[14px]">
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-ink-secondary">Reference number</dt>
            <dd className="id-mono font-medium text-ink">{created.reference}</dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-ink-secondary">Primary currency</dt>
            <dd className="font-medium text-ink">{created.primaryCurrency}</dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-ink-secondary">Selected card finish</dt>
            <dd className="font-medium text-ink">{chosenCard.name}</dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="text-ink-secondary">Country of residence</dt>
            <dd className="font-medium text-ink">{created.country}</dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={`/app?currency=${created.primaryCurrency}`}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-6 text-[14px] font-medium text-accent-fg hover:bg-accent-hover"
          >
            <span>Open live workspace</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setFullName("");
              setEmail("");
            }}
            className="inline-flex min-h-[46px] items-center rounded-full border border-line-strong bg-canvas px-6 text-[14px] font-medium text-ink hover:bg-band cursor-pointer"
          >
            Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[20px] border border-line bg-surface p-6 md:p-9 elevation-sm space-y-6"
    >
      {formError && (
        <div role="alert" className="rounded-[10px] border border-critical/40 bg-canvas px-4 py-3 text-[14px] text-critical">
          {formError}
        </div>
      )}

      <div>
        <span className="block text-[13px] font-medium text-ink-secondary">Account type</span>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {(["personal", "joint"] as const).map((kind) => {
            const active = accountType === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setAccountType(kind)}
                className={`min-h-[48px] rounded-[12px] border px-4 text-[14px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-line-strong bg-canvas text-ink-secondary hover:text-ink"
                }`}
              >
                {kind === "personal" ? "Personal account" : "Joint account"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="open-name" className="block text-[13px] font-medium text-ink-secondary">
            Full legal name
          </label>
          <input
            id="open-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Chidinma Eze"
            aria-invalid={Boolean(fieldErrors.fullName?.length)}
            className="mt-1.5 min-h-[48px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
          />
          {fieldErrors.fullName?.[0] && (
            <p className="mt-1.5 text-[13px] text-critical">{fieldErrors.fullName[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="open-email" className="block text-[13px] font-medium text-ink-secondary">
            Email address
          </label>
          <input
            id="open-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email?.length)}
            className="mt-1.5 min-h-[48px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
          />
          {fieldErrors.email?.[0] && (
            <p className="mt-1.5 text-[13px] text-critical">{fieldErrors.email[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="open-country" className="block text-[13px] font-medium text-ink-secondary">
            Country of residence
          </label>
          <select
            id="open-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="mt-1.5 min-h-[48px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="open-currency" className="block text-[13px] font-medium text-ink-secondary">
            Primary currency
          </label>
          <select
            id="open-currency"
            value={primaryCurrency}
            onChange={(e) => setPrimaryCurrency(e.target.value as CurrencyCode)}
            className="mt-1.5 min-h-[48px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
          >
            {CURRENCY_LIST.map((code) => (
              <option key={code} value={code}>
                {code} ({CURRENCIES[code].name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="block text-[13px] font-medium text-ink-secondary">
          Physical card finish
        </span>
        <div className="mt-2.5 divide-y divide-line rounded-[12px] border border-line-strong bg-canvas">
          {CARD_FINISHES.map((finish) => {
            const selected = cardFinish === finish.id;
            return (
              <button
                key={finish.id}
                type="button"
                onClick={() => setCardFinish(finish.id)}
                className={`flex min-h-[60px] w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors cursor-pointer first:rounded-t-[11px] last:rounded-b-[11px] ${
                  selected ? "bg-accent-soft/65" : "hover:bg-band/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full border border-[oklch(0.205_0.024_195/0.25)]"
                    style={{ backgroundColor: finish.imageAccent }}
                  />
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{finish.name}</p>
                    <p className="text-[12px] text-ink-secondary">
                      {finish.material} · {finish.weight}
                    </p>
                  </div>
                </div>
                <span className="text-[13px] font-medium text-ink tabular-nums shrink-0">
                  {selected ? "Selected" : finish.fee}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-ink-muted">
          No credit check performed in this interactive demo.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-accent px-7 text-[15px] font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
        >
          <span>{submitting ? "Submitting..." : "Submit application"}</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
