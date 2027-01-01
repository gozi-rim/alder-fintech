import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { OpenAccountForm } from "@/components/open-account-form";
import { CARD_FINISHES } from "@/lib/catalog";
import type { CardFinish } from "@/lib/types";

export const metadata: Metadata = {
  title: "Open an account",
  description: "Open a personal or joint multi-currency Alder account across USD, GBP, EUR, and NGN.",
};

interface OpenPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OpenAccountPage({ searchParams }: OpenPageProps) {
  const params = await searchParams;
  const rawCard = Array.isArray(params.card) ? params.card[0] : params.card;
  const validIds = CARD_FINISHES.map((c) => c.id);
  const initialCard: CardFinish =
    rawCard && validIds.includes(rawCard as CardFinish)
      ? (rawCard as CardFinish)
      : "pine-metal";

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="flex-1 px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-[720px]">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[14px] font-medium text-ink-secondary hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to Alder home</span>
          </Link>

          <h1 className="mt-4 font-display text-[clamp(2rem,1.4rem+2vw,3rem)] font-semibold leading-[1.08] tracking-[-0.032em] text-ink">
            Open your Alder account
          </h1>
          <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-ink-secondary">
            Choose your primary currency and physical card finish. Every plan includes USD, GBP, EUR, and NGN account details with no minimum balance.
          </p>

          <div className="mt-8">
            <OpenAccountForm initialCard={initialCard} />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
