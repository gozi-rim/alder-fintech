"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CARD_FINISHES } from "@/lib/catalog";
import type { CardFinish } from "@/lib/types";

export function CardCraftSection() {
  const [selectedId, setSelectedId] = useState<CardFinish>("pine-metal");
  const active = CARD_FINISHES.find((c) => c.id === selectedId) ?? CARD_FINISHES[0];

  return (
    <section id="cards" className="border-t border-line bg-canvas py-18 md:py-24">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-band elevation-sm">
              <Image
                src="/images/card-trio-studio.jpg"
                alt="Three minimalist Alder debit cards stacked on limestone: Anodized Pine Metal, Mineral Mist Silver, and Eucalyptus Stone Standard"
                fill
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-display text-[clamp(1.65rem,1.25rem+1.5vw,2.45rem)] font-semibold leading-[1.12] tracking-[-0.028em] text-ink">
              Three understated card finishes, zero printed numbers
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-ink-secondary">
              Card numbers, expiry dates, and security codes live behind device authentication inside your workspace, keeping the physical plate clean if lost or photographed.
            </p>

            {/* Finish selector */}
            <div
              role="tablist"
              aria-label="Card material finishes"
              className="mt-7 flex flex-wrap gap-2 border-b border-line pb-4"
            >
              {CARD_FINISHES.map((finish) => {
                const isSelected = finish.id === selectedId;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(finish.id)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 text-[13px] font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-accent bg-accent text-accent-fg"
                        : "border-line-strong bg-surface text-ink-secondary hover:text-ink hover:bg-band/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full border border-[oklch(1_0_0/0.35)]"
                      style={{ backgroundColor: finish.imageAccent }}
                    />
                    <span>{finish.name.replace(" Standard", "")}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-5 panel-enter" key={active.id}>
              <p className="text-[15px] leading-relaxed text-ink-secondary">
                {active.summary}
              </p>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-b border-line py-5 text-[14px]">
                <div>
                  <dt className="text-[12px] text-ink-muted">Material</dt>
                  <dd className="mt-0.5 font-medium text-ink">{active.material}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-muted">Weight</dt>
                  <dd className="mt-0.5 font-medium text-ink tabular-nums">{active.weight}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-muted">Included with</dt>
                  <dd className="mt-0.5 font-medium text-ink tabular-nums">
                    {active.tier} ({active.fee})
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] text-ink-muted">Dispatch</dt>
                  <dd className="mt-0.5 font-medium text-ink">{active.delivery}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={`/open?card=${active.id}`}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-6 text-[14px] font-medium text-accent-fg transition-colors hover:bg-accent-hover active:scale-[0.98]"
                >
                  <span>{active.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </Link>
                <Link
                  href="/app?tab=cards"
                  className="inline-flex min-h-[46px] items-center text-[14px] font-medium text-ink-secondary hover:text-ink"
                >
                  Preview card controls
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
