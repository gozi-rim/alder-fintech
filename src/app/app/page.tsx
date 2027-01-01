import type { Metadata } from "next";
import { readLedger } from "@/lib/ledger-store";
import { CURRENCY_LIST } from "@/lib/money";
import { WorkspaceClient, type WorkspaceTab } from "@/components/workspace/workspace-client";
import type { CurrencyCode } from "@/lib/types";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Inspect multi-currency balances, Savings Pockets, transactions, transfers, and card controls.",
};

export const dynamic = "force-dynamic";

interface AppPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickString(val: string | string[] | undefined): string {
  return Array.isArray(val) ? (val[0] ?? "") : (val ?? "");
}

export default async function WorkspacePage({ searchParams }: AppPageProps) {
  const params = await searchParams;
  const ledger = await readLedger();

  const rawCurrency = pickString(params.currency).toUpperCase() as CurrencyCode;
  const initialCurrency: CurrencyCode = CURRENCY_LIST.includes(rawCurrency) ? rawCurrency : "USD";
  const initialCategory = pickString(params.category) || "All";
  const initialQuery = pickString(params.q);
  const rawTab = pickString(params.tab);
  const initialTab: WorkspaceTab =
    rawTab === "pockets" || rawTab === "cards" ? rawTab : "overview";

  return (
    <WorkspaceClient
      initialLedger={ledger}
      initialCurrency={initialCurrency}
      initialCategory={initialCategory}
      initialQuery={initialQuery}
      initialTab={initialTab}
    />
  );
}
