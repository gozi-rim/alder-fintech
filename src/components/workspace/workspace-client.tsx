"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Home,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PiggyBank,
  Plus,
  Search,
  Send,
  X,
} from "lucide-react";
import { AlderLogo } from "@/components/alder-logo";
import { CashflowChart } from "@/components/cashflow-chart";
import { PocketAllocationRail } from "@/components/pocket-allocation-rail";
import { CardControls } from "./card-controls";
import { PocketModal } from "./pocket-modal";
import { ToastBanner, type ToastMessage } from "./toast-banner";
import { TransactionDrawer } from "./transaction-drawer";
import { TransferModal } from "./transfer-modal";
import { CURRENCIES, CURRENCY_LIST, formatIsoDateShort, formatMinor } from "@/lib/money";
import type { CurrencyCode, LedgerState, Pocket, TransactionCategory, TransactionRecord } from "@/lib/types";

export type WorkspaceTab = "overview" | "pockets" | "cards";

interface WorkspaceClientProps {
  initialLedger: LedgerState;
  initialCurrency: CurrencyCode;
  initialCategory: string;
  initialQuery: string;
  initialTab: WorkspaceTab;
}

const CATEGORIES: Array<"All" | TransactionCategory> = [
  "All",
  "Groceries",
  "Housing",
  "Dining",
  "Transit",
  "Salary",
  "Travel",
  "Utilities",
  "Transfer",
  "Pocket",
];

export function WorkspaceClient({
  initialLedger,
  initialCurrency,
  initialCategory,
  initialQuery,
  initialTab,
}: WorkspaceClientProps) {
  const [ledger, setLedger] = useState<LedgerState>(initialLedger);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [category, setCategory] = useState<string>(initialCategory);
  const [query, setQuery] = useState<string>(initialQuery);
  const [tab, setTab] = useState<WorkspaceTab>(initialTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedPocketId, setSelectedPocketId] = useState<string | null>(null);
  const [activeTx, setActiveTx] = useState<TransactionRecord | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [pocketOpen, setPocketOpen] = useState(false);
  const [busyPocketId, setBusyPocketId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [toastCounter, setToastCounter] = useState(1);

  const notify = (tone: "success" | "error", text: string) => {
    setToastCounter((c) => {
      const next = c + 1;
      setToast({ id: next, tone, text });
      return next;
    });
  };

  const syncUrl = (next: {
    currency?: CurrencyCode;
    category?: string;
    q?: string;
    tab?: WorkspaceTab;
  }) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const c = next.currency ?? currency;
    const cat = next.category ?? category;
    const q = next.q ?? query;
    const t = next.tab ?? tab;

    params.set("currency", c);
    if (cat && cat !== "All") params.set("category", cat);
    else params.delete("category");
    if (q.trim()) params.set("q", q.trim());
    else params.delete("q");
    if (t !== "overview") params.set("tab", t);
    else params.delete("tab");

    const qs = params.toString();
    const target = qs ? `/app?${qs}` : "/app";
    window.history.replaceState(null, "", target);
  };

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    setSelectedPocketId(null);
    syncUrl({ currency: next });
  };

  const handleCategoryChange = (next: string) => {
    setCategory(next);
    syncUrl({ category: next });
  };

  const handleQueryChange = (next: string) => {
    setQuery(next);
    syncUrl({ q: next });
  };

  const handleTabChange = (next: WorkspaceTab) => {
    setTab(next);
    setMobileNavOpen(false);
    syncUrl({ tab: next });
  };

  const filteredTransactions = useMemo(() => {
    const qNorm = query.trim().toLowerCase();
    return ledger.transactions.filter((tx) => {
      if (tx.currency !== currency) return false;
      if (category !== "All" && tx.category !== category) return false;
      if (!qNorm) return true;
      return (
        tx.merchant.toLowerCase().includes(qNorm) ||
        tx.reference.toLowerCase().includes(qNorm) ||
        tx.rail.toLowerCase().includes(qNorm) ||
        tx.note.toLowerCase().includes(qNorm)
      );
    });
  }, [ledger.transactions, currency, category, query]);

  const activeCurrencyPockets = useMemo(
    () => ledger.pockets.filter((p) => p.currency === currency),
    [ledger.pockets, currency]
  );

  const totalAllPockets = ledger.pockets.length;
  const activeMonth =
    ledger.cashflowByCurrency[currency][ledger.cashflowByCurrency[currency].length - 1] ?? {
      month: "Dec",
      incomeMinor: 0,
      spendMinor: 0,
    };

  const handleMovePocket = async (pocket: Pocket, direction: "deposit" | "withdraw") => {
    const stepMinor = pocket.currency === "NGN" ? 5000000 : 10000; // ₦50,000 or $100 / £100 / €100
    setBusyPocketId(pocket.id);
    try {
      const res = await fetch(`/api/pockets/${pocket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction, amountMinor: stepMinor }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error ?? "Unable to update Pocket balance.");
      } else {
        setLedger(data.ledger as LedgerState);
        notify(
          "success",
          direction === "deposit"
            ? `Added ${formatMinor(stepMinor, pocket.currency)} to ${pocket.name}.`
            : `Returned ${formatMinor(stepMinor, pocket.currency)} from ${pocket.name} to checking.`
        );
      }
    } catch {
      notify("error", "Network error while moving Pocket funds.");
    } finally {
      setBusyPocketId(null);
    }
  };

  const handleCopyReference = (reference: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(reference).catch(() => {});
    }
    notify("success", `Copied reference ${reference}.`);
  };

  const navItems: Array<{ id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "pockets", label: `Pockets (${totalAllPockets})`, icon: PiggyBank },
    { id: "cards", label: "Cards", icon: CreditCard },
  ];

  const accountDetail = ledger.accountDetails[currency];

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`sticky top-0 z-40 hidden h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex ${
          sidebarCollapsed ? "w-[74px]" : "w-[248px]"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <Link
            href="/"
            aria-label="Back to Alder home"
            className="inline-flex min-h-[44px] items-center overflow-hidden"
          >
            {sidebarCollapsed ? (
              <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <path
                  d="M5.5 19.5L14 6.5L22.5 19.5"
                  stroke="oklch(0.315 0.068 178)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 22L14 15L18.5 22"
                  stroke="oklch(0.495 0.045 185)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <AlderLogo size="sm" />
            )}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3.5 top-16 z-40 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-secondary hover:text-ink elevation-sm cursor-pointer"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          )}
        </button>

        <nav aria-label="Workspace sections" className="flex-1 overflow-y-auto space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabChange(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-[10px] px-3 text-[14px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-accent-soft text-ink"
                    : "text-ink-secondary hover:bg-band/70 hover:text-ink"
                } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
              >
                <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-accent" : ""}`} strokeWidth={1.6} aria-hidden="true" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          {!sidebarCollapsed && (
            <div className="mt-6 border-t border-line pt-5">
              <p className="px-3 text-[12px] font-medium text-ink-muted">Currencies</p>
              <div className="mt-2 space-y-0.5">
                {CURRENCY_LIST.map((code) => {
                  const active = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleCurrencyChange(code)}
                      className={`flex min-h-[40px] w-full items-center justify-between rounded-[8px] px-3 text-[13px] transition-colors cursor-pointer ${
                        active
                          ? "bg-band font-semibold text-ink"
                          : "text-ink-secondary hover:bg-band/50 hover:text-ink"
                      }`}
                    >
                      <span>{code}</span>
                      <span className="tabular-nums text-ink-muted">
                        {formatMinor(ledger.balancesMinor[code], code, { compact: true })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        <div className="border-t border-line p-3 space-y-1">
          <Link
            href="/"
            className={`flex min-h-[42px] items-center gap-3 rounded-[8px] px-3 text-[13px] font-medium text-ink-secondary hover:bg-band/60 hover:text-ink ${
              sidebarCollapsed ? "justify-center px-0" : ""
            }`}
          >
            <Home className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            {!sidebarCollapsed && <span>Marketing site</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-canvas/94 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open workspace navigation"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-band lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate whitespace-nowrap font-display text-[17px] sm:text-[20px] font-semibold tracking-[-0.022em] text-ink">
                {tab === "overview"
                  ? "Account overview"
                  : tab === "pockets"
                    ? "Savings Pockets"
                    : "Card controls"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPocketOpen(true)}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 text-[13px] font-medium text-ink transition-colors hover:bg-band cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              <span>New Pocket</span>
            </button>

            <button
              type="button"
              onClick={() => setTransferOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-medium text-accent-fg transition-colors hover:bg-accent-hover cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              <span>Send money</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer Nav */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Workspace navigation">
            <div
              className="fixed inset-0 bg-[oklch(0.205_0.024_195/0.35)]"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 flex h-[100dvh] w-[280px] flex-col bg-surface p-4 elevation-md">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <AlderLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close workspace navigation"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-band cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
              <div className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabChange(item.id)}
                      className={`flex min-h-[46px] w-full items-center gap-3 rounded-[10px] px-3 text-[15px] font-medium cursor-pointer ${
                        active ? "bg-accent-soft text-ink" : "text-ink-secondary"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setPocketOpen(true);
                  }}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-line-strong text-[14px] font-medium text-ink cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  <span>Create a Pocket</span>
                </button>
              </div>
              <div className="mt-auto border-t border-line pt-4">
                <Link
                  href="/"
                  className="flex min-h-[44px] items-center gap-2 text-[14px] font-medium text-ink-secondary"
                >
                  <Home className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  <span>Back to home</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1140px] flex-1 px-4 py-6 md:px-8 md:py-8">
          {/* Currency switcher + account details strip */}
          <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] text-ink-muted">
                {ledger.accountHolder} · {ledger.planName} plan · {accountDetail.label}
              </p>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Routing <span className="id-mono text-ink">{accountDetail.routingOrSort}</span> · Account{" "}
                <span className="id-mono text-ink">{accountDetail.accountNumber}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1 self-start sm:self-auto">
              {CURRENCY_LIST.map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCurrencyChange(code)}
                    className={`min-h-[36px] rounded-full px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-accent text-accent-fg"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {CURRENCIES[code].symbol} {code}
                  </button>
                );
              })}
            </div>
          </div>

          {tab === "overview" && (
            <div className="mt-7 space-y-9 panel-enter">
              {/* Allocation Rail + Clean Metrics Row */}
              <section className="rounded-[18px] border border-line bg-surface p-5 md:p-7 elevation-sm">
                <PocketAllocationRail
                  currency={currency}
                  checkingMinor={ledger.balancesMinor[currency]}
                  pockets={ledger.pockets}
                  selectedPocketId={selectedPocketId}
                  onSelectPocket={setSelectedPocketId}
                />

                <div className="mt-6 grid grid-cols-1 gap-5 border-t border-line pt-5 sm:grid-cols-3">
                  <div>
                    <p className="text-[12px] text-ink-muted">
                      {activeMonth.month} income ({currency})
                    </p>
                    <p className="mt-1 text-[20px] font-semibold text-positive tabular-nums">
                      {formatMinor(activeMonth.incomeMinor, currency, { signed: "credit" })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-ink-muted">
                      {activeMonth.month} spending ({currency})
                    </p>
                    <p className="mt-1 text-[20px] font-semibold text-ink tabular-nums">
                      {formatMinor(activeMonth.spendMinor, currency, { signed: "debit" })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-ink-muted">Active currency Pockets</p>
                    <p className="mt-1 text-[20px] font-semibold text-ink tabular-nums">
                      {activeCurrencyPockets.length}
                    </p>
                  </div>
                </div>
              </section>

              {/* Labelled 6-Month Cashflow Chart */}
              <section className="rounded-[18px] border border-line bg-surface p-5 md:p-7 elevation-sm">
                <CashflowChart
                  currency={currency}
                  data={ledger.cashflowByCurrency[currency]}
                  height={272}
                />
              </section>

              {/* Searchable & Filterable Transaction Ledger */}
              <section className="rounded-[18px] border border-line bg-surface p-5 md:p-7 elevation-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="font-display text-[19px] font-semibold text-ink">
                      {currency} ledger
                    </h2>
                    <p className="text-[13px] text-ink-muted">
                      Showing {filteredTransactions.length} transaction{filteredTransactions.length === 1 ? "" : "s"}. Select any row for the receipt.
                    </p>
                  </div>

                  <div className="relative w-full md:w-[270px]">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => handleQueryChange(e.target.value)}
                      placeholder="Search merchant or ref"
                      aria-label="Search transactions"
                      className="min-h-[42px] w-full rounded-full border border-line-strong bg-canvas pl-10 pr-4 text-[16px] md:text-[14px] text-ink outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-b border-line pb-4">
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`min-h-[34px] rounded-full px-3 text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-accent text-accent-fg"
                            : "text-ink-secondary hover:bg-band hover:text-ink"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {filteredTransactions.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-[15px] font-medium text-ink">
                      No matching {currency} transactions
                    </p>
                    <p className="mt-1 text-[14px] text-ink-muted">
                      Try clearing the search term or choosing another category.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategory("All");
                        setQuery("");
                        syncUrl({ category: "All", q: "" });
                      }}
                      className="mt-4 min-h-[42px] rounded-full border border-line-strong px-5 text-[14px] font-medium text-ink hover:bg-band cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mobile stacked rows */}
                    <div className="divide-y divide-line md:hidden">
                      {filteredTransactions.map((tx) => (
                        <button
                          key={`m-${tx.id}`}
                          type="button"
                          onClick={() => setActiveTx(tx)}
                          className="flex min-h-[64px] w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:bg-band/45 cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {tx.direction === "credit" ? (
                              <ArrowDownLeft className="h-4 w-4 shrink-0 text-positive" strokeWidth={1.6} aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.6} aria-hidden="true" />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-medium text-ink">{tx.merchant}</p>
                              <p className="mt-0.5 text-[12px] text-ink-muted">
                                {tx.category} · {formatIsoDateShort(tx.dateIso)}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p
                              className={`text-[14px] font-semibold tabular-nums ${
                                tx.direction === "credit" ? "text-positive" : "text-ink"
                              }`}
                            >
                              {formatMinor(tx.amountMinor, tx.currency, {
                                signed: tx.direction,
                              })}
                            </p>
                            <p
                              className={`mt-0.5 text-[12px] font-medium ${
                                tx.status === "Pending" ? "text-warning" : "text-positive"
                              }`}
                            >
                              {tx.status}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Desktop table */}
                    <div className="ledger-scroll hidden overflow-x-auto md:block">
                      <table className="w-full min-w-[660px] text-left text-[14px]">
                        <thead>
                          <tr className="border-b border-line text-[13px] text-ink-muted">
                            <th className="py-3 pr-4 font-medium">Counterparty</th>
                            <th className="py-3 px-4 font-medium">Reference</th>
                            <th className="py-3 px-4 font-medium">Rail</th>
                            <th className="py-3 px-4 font-medium">Date</th>
                            <th className="py-3 px-4 font-medium">Status</th>
                            <th className="py-3 pl-4 text-right font-medium">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {filteredTransactions.map((tx) => (
                            <tr
                              key={tx.id}
                              onClick={() => setActiveTx(tx)}
                              className="cursor-pointer transition-colors hover:bg-band/55"
                            >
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
                              <td className="py-3.5 px-4">
                                <span className="id-mono text-[13px] text-ink-secondary underline decoration-line-strong underline-offset-2">
                                  {tx.reference}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-ink-secondary">{tx.rail}</td>
                              <td className="py-3.5 px-4 text-ink-secondary tabular-nums">
                                {formatIsoDateShort(tx.dateIso)}
                              </td>
                              <td
                                className={`py-3.5 px-4 font-medium ${
                                  tx.status === "Pending" ? "text-warning" : "text-positive"
                                }`}
                              >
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
                  </>
                )}
              </section>
            </div>
          )}

          {tab === "pockets" && (
            <div className="mt-7 space-y-6 panel-enter">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[20px] font-semibold text-ink">
                    All Savings Pockets
                  </h2>
                  <p className="text-[14px] text-ink-secondary">
                    Move funds instantly between checking and your dedicated goal Pockets.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPocketOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 text-[14px] font-medium text-accent-fg hover:bg-accent-hover cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  <span>New Pocket</span>
                </button>
              </div>

              <div className="rounded-[18px] border border-line bg-surface p-5 md:p-7 elevation-sm">
                <PocketAllocationRail
                  currency={currency}
                  checkingMinor={ledger.balancesMinor[currency]}
                  pockets={ledger.pockets}
                  selectedPocketId={selectedPocketId}
                  onSelectPocket={setSelectedPocketId}
                />
              </div>

              <div className="divide-y divide-line rounded-[18px] border border-line bg-surface px-5 md:px-7 elevation-sm">
                {ledger.pockets.map((pocket) => {
                  const pct = Math.min(
                    100,
                    Math.round((pocket.balanceMinor / Math.max(1, pocket.targetMinor)) * 100)
                  );
                  const stepLabel = pocket.currency === "NGN" ? "₦50,000" : `${CURRENCIES[pocket.currency].symbol}100`;
                  const isBusy = busyPocketId === pocket.id;
                  return (
                    <div
                      key={pocket.id}
                      className="flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h3 className="text-[16px] font-semibold text-ink">{pocket.name}</h3>
                          <span className="text-[13px] text-ink-muted">{pocket.currency}</span>
                        </div>
                        <p className="mt-0.5 text-[13px] text-ink-secondary">{pocket.autoRule}</p>
                        <div className="mt-3 max-w-[340px]">
                          <div className="flex justify-between text-[13px] tabular-nums">
                            <span className="font-semibold text-ink">
                              {formatMinor(pocket.balanceMinor, pocket.currency)}
                            </span>
                            <span className="text-ink-muted">
                              Target {formatMinor(pocket.targetMinor, pocket.currency)} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-band">
                            <div
                              className="h-full rounded-full bg-accent transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleMovePocket(pocket, "withdraw")}
                          className="min-h-[42px] rounded-full border border-line-strong bg-canvas px-4 text-[13px] font-medium text-ink hover:bg-band disabled:opacity-50 cursor-pointer"
                        >
                          Withdraw {stepLabel}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleMovePocket(pocket, "deposit")}
                          className="min-h-[42px] rounded-full bg-accent px-4 text-[13px] font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
                        >
                          Add {stepLabel}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "cards" && (
            <div className="mt-7 rounded-[18px] border border-line bg-surface p-5 md:p-7 elevation-sm panel-enter">
              <CardControls
                cards={ledger.cards}
                onUpdated={(nextLedger, message) => {
                  setLedger(nextLedger);
                  notify("success", message);
                }}
                onError={(message) => notify("error", message)}
              />
            </div>
          )}
        </main>
      </div>

      <TransactionDrawer
        transaction={activeTx}
        onClose={() => setActiveTx(null)}
        onCopyReference={handleCopyReference}
      />

      <TransferModal
        open={transferOpen}
        defaultCurrency={currency}
        balancesMinor={ledger.balancesMinor}
        onClose={() => setTransferOpen(false)}
        onSuccess={(nextLedger, message) => {
          setLedger(nextLedger);
          notify("success", message);
        }}
        onError={(message) => notify("error", message)}
      />

      <PocketModal
        open={pocketOpen}
        defaultCurrency={currency}
        balancesMinor={ledger.balancesMinor}
        onClose={() => setPocketOpen(false)}
        onSuccess={(nextLedger, message) => {
          setLedger(nextLedger);
          notify("success", message);
        }}
        onError={(message) => notify("error", message)}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
