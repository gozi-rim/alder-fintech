import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, Landmark, ShieldCheck, CircleSlash } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HomeProductPreview } from "@/components/home-product-preview";
import { FxConverterSection } from "@/components/fx-converter-section";
import { CardCraftSection } from "@/components/card-craft-section";
import { readLedger } from "@/lib/ledger-store";
import { CURRENCY_LIST, formatMinor } from "@/lib/money";
import { SAFEGUARDING_ITEMS } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const SAFEGUARDING_ICONS = [Landmark, ShieldCheck, Lock, CircleSlash];

export default async function HomePage() {
  const ledger = await readLedger();

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="flex-1">
        {/* V1: Centered editorial hero + architectural daylight card photograph */}
        <section className="px-5 pt-10 pb-14 md:px-8 md:pt-14 md:pb-20">
          <div className="mx-auto max-w-[1200px]">
            <div className="mx-auto max-w-[780px] text-center">
              <h1 className="font-display text-[clamp(2.35rem,1.5rem+3.4vw,4.15rem)] font-semibold leading-[1.03] tracking-[-0.036em] text-ink">
                Everyday banking built for calm clarity
              </h1>
              <p className="mx-auto mt-4 max-w-[54ch] text-[clamp(1.0625rem,1rem+0.25vw,1.1875rem)] leading-[1.55] text-ink-secondary">
                Hold USD, GBP, EUR, and NGN in one account, separate bills into Pockets, and spend abroad at the mid-market rate with instant card controls.
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <Link
                  href="/open"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-[15px] font-medium text-accent-fg transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98] sm:w-auto"
                >
                  <span>Open a personal account</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </Link>
                <Link
                  href="/app"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-line-strong bg-surface px-7 text-[15px] font-medium text-ink transition-colors duration-150 hover:bg-band/70 active:scale-[0.98] sm:w-auto"
                >
                  Try the live workspace
                </Link>
              </div>
            </div>

            <div className="mx-auto mt-9 max-w-[1120px]">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[22px] bg-band elevation-md">
                <Image
                  src="/images/hero-card-desk.jpg"
                  alt="Brushed pine-slate anodized metal Alder debit card resting on an open linen ledger notebook beside a ceramic espresso cup in morning daylight"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 1120px"
                  className="object-cover object-center"
                />
              </div>

              {/* Quiet multi-currency sample balance strip anchored beneath hero image */}
              <div className="mt-6 border-t border-b border-line py-5">
                <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
                  {CURRENCY_LIST.map((code) => (
                    <Link
                      key={code}
                      href={`/app?currency=${code}`}
                      className="group flex flex-col transition-opacity hover:opacity-80"
                    >
                      <span className="text-[12px] font-medium text-ink-muted">
                        {ledger.accountDetails[code].label}
                      </span>
                      <span className="mt-1 font-sans text-[clamp(1.12rem,0.98rem+0.55vw,1.38rem)] font-semibold tracking-[-0.025em] text-ink tabular-nums">
                        {formatMinor(ledger.balancesMinor[code], code)}
                      </span>
                    </Link>
                  ))}
                </div>
                <p className="mt-4 text-[12px] text-ink-muted">
                  Illustrative workspace balances from the live interactive demo ledger. Select any currency to inspect its transactions.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* V2: Real labelled product UI preview */}
        <HomeProductPreview ledger={ledger} />

        {/* V3: Asymmetric editorial lifestyle split (7/12 photo + 5/12 structured copy) */}
        <section className="border-t border-line bg-canvas py-18 md:py-24">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
              <div className="lg:col-span-7">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-band elevation-sm">
                  <Image
                    src="/images/lifestyle-checkout.jpg"
                    alt="Hand tapping a matte dark pine-slate contactless Alder card at a sunlit bakery payment counter"
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 100vw, 660px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <h2 className="font-display text-[clamp(1.65rem,1.25rem+1.4vw,2.35rem)] font-semibold leading-[1.12] tracking-[-0.028em] text-ink">
                  Built for the morning coffee run and the cross-border invoice
                </h2>

                <div className="mt-7 divide-y divide-line border-t border-b border-line">
                  <div className="py-4">
                    <h3 className="text-[15px] font-semibold text-ink">
                      Instant spend receipts
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                      Every tap posts with the exact merchant name, local currency, settlement rail, and conversion rate.
                    </p>
                  </div>
                  <div className="py-4">
                    <h3 className="text-[15px] font-semibold text-ink">
                      Automatic Pocket round-ups
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                      Spare change routes straight into a goal Pocket like Lisbon Autumn Trip without interrupting checkout.
                    </p>
                  </div>
                  <div className="py-4">
                    <h3 className="text-[15px] font-semibold text-ink">
                      Direct local settlement rails
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                      Move money over ACH, Faster Payments, SEPA Instant, and NIP with integer-exact accounting and no hidden spread.
                    </p>
                  </div>
                  <div className="py-4">
                    <h3 className="text-[15px] font-semibold text-ink">
                      One-tap travel freeze
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-secondary">
                      Toggle international payments or contactless tapping individually whenever your plans change.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* V4: Secondary tool band (FX converter + fee schedule table) */}
        <FxConverterSection />

        {/* V5: Physical card finishes */}
        <CardCraftSection />

        {/* Safeguarding & trust rail */}
        <section id="security" className="border-t border-line bg-surface py-16 md:py-20">
          <div className="mx-auto max-w-[1200px] px-5 md:px-8">
            <div className="max-w-[52ch]">
              <h2 className="font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-semibold leading-[1.16] tracking-[-0.024em] text-ink">
                Safeguarding and account controls
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-ink-secondary">
                Practical protections designed around transparency rather than jargon.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {SAFEGUARDING_ITEMS.map((item, idx) => {
                const Icon = SAFEGUARDING_ICONS[idx] ?? ShieldCheck;
                return (
                  <div key={item.title} className="space-y-2.5">
                    <Icon className="h-5 w-5 text-accent" strokeWidth={1.6} aria-hidden="true" />
                    <h3 className="text-[15px] font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="text-[14px] leading-relaxed text-ink-secondary">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-line pt-10 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-[22px] font-semibold tracking-[-0.022em] text-ink">
                  Ready to try the full ledger
                </h3>
                <p className="mt-1 text-[15px] text-ink-secondary">
                  Send test transfers, create Pockets, and adjust card limits with persisted server state.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/app"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-line-strong bg-canvas px-6 text-[14px] font-medium text-ink transition-colors hover:bg-band"
                >
                  Open workspace
                </Link>
                <Link
                  href="/open"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-accent px-6 text-[14px] font-medium text-accent-fg transition-colors hover:bg-accent-hover"
                >
                  <span>Open an account</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
