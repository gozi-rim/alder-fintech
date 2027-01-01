import React from "react";
import Link from "next/link";
import { AlderLogo } from "./alder-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-band/60">
      <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-8 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center">
              <AlderLogo />
            </Link>
            <p className="mt-4 max-w-[40ch] text-[14px] leading-relaxed text-ink-secondary">
              Multi-currency everyday banking across USD, GBP, EUR, and NGN. Hold spending balances separately from Savings Pockets and manage cards directly from your desk or phone.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-[14px] font-semibold text-ink">Product</h3>
              <ul className="mt-3 space-y-2.5 text-[14px] text-ink-secondary">
                <li>
                  <Link href="/#accounts" className="hover:text-ink transition-colors">
                    Accounts and Pockets
                  </Link>
                </li>
                <li>
                  <Link href="/#rates" className="hover:text-ink transition-colors">
                    FX and fee schedule
                  </Link>
                </li>
                <li>
                  <Link href="/#cards" className="hover:text-ink transition-colors">
                    Card finishes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-semibold text-ink">Workspace</h3>
              <ul className="mt-3 space-y-2.5 text-[14px] text-ink-secondary">
                <li>
                  <Link href="/app" className="hover:text-ink transition-colors">
                    Live demo app
                  </Link>
                </li>
                <li>
                  <Link href="/open" className="hover:text-ink transition-colors">
                    Open an account
                  </Link>
                </li>
                <li>
                  <Link href="/sign-in" className="hover:text-ink transition-colors">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[14px] font-semibold text-ink">Safeguarding</h3>
              <ul className="mt-3 space-y-2.5 text-[14px] text-ink-secondary">
                <li>
                  <Link href="/#security" className="hover:text-ink transition-colors">
                    Client fund rules
                  </Link>
                </li>
                <li>
                  <Link href="/app?currency=NGN" className="hover:text-ink transition-colors">
                    NIP local rail view
                  </Link>
                </li>
                <li>
                  <Link href="/app?currency=EUR" className="hover:text-ink transition-colors">
                    SEPA Instant view
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[13px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Interactive demonstration product. Balances, exchange rates, and transfers shown here are illustrative sample records stored locally.
          </p>
          <p className="tabular-nums shrink-0">© 2026 Alder Financial</p>
        </div>
      </div>
    </footer>
  );
}
