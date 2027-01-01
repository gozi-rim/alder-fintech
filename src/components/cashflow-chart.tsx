"use client";

import React, { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CURRENCIES, formatMinor } from "@/lib/money";
import type { CurrencyCode, MonthlyCashflowPoint } from "@/lib/types";

interface CashflowChartProps {
  currency: CurrencyCode;
  data: MonthlyCashflowPoint[];
  height?: number;
}

const subscribeNoop = () => () => {};

interface ChartDatum {
  month: string;
  income: number;
  spend: number;
  incomeMinor: number;
  spendMinor: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  label?: string;
  currency: CurrencyCode;
}

function CashflowTooltip({ active, payload, label, currency }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;
  const netMinor = row.incomeMinor - row.spendMinor;

  return (
    <div className="rounded-[10px] border border-line-strong bg-surface px-3.5 py-2.5 text-[13px] elevation-sm">
      <p className="font-semibold text-ink">{label} 2026 ({currency})</p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <div className="flex items-center justify-between gap-5">
          <span className="text-ink-secondary">Income</span>
          <span className="font-medium text-accent">{formatMinor(row.incomeMinor, currency)}</span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-ink-secondary">Spending</span>
          <span className="font-medium text-secondary">{formatMinor(row.spendMinor, currency)}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-5 border-t border-line pt-1">
          <span className="text-ink-muted">Net saved</span>
          <span className={`font-semibold ${netMinor >= 0 ? "text-positive" : "text-critical"}`}>
            {formatMinor(netMinor, currency, { signed: "auto" })}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CashflowChart({ currency, data, height = 272 }: CashflowChartProps) {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const meta = CURRENCIES[currency];
  const chartData: ChartDatum[] = data.map((pt) => ({
    month: pt.month,
    income: pt.incomeMinor / 100,
    spend: pt.spendMinor / 100,
    incomeMinor: pt.incomeMinor,
    spendMinor: pt.spendMinor,
  }));

  const formatYAxis = (value: number) => {
    if (value === 0) return `${meta.symbol}0`;
    if (value >= 1_000_000) {
      const m = value / 1_000_000;
      return `${meta.symbol}${Number.isInteger(m) ? m : Number(m.toFixed(1))}M`;
    }
    if (value >= 1_000) {
      const k = value / 1_000;
      return `${meta.symbol}${Number.isInteger(k) ? k : Number(k.toFixed(1))}k`;
    }
    return `${meta.symbol}${Math.round(value)}`;
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[14px] font-semibold text-ink">
            Monthly cashflow ({currency})
          </p>
          <p className="text-[13px] text-ink-muted">
            Six-month income and card spending in {meta.name} ({meta.symbol})
          </p>
        </div>

        <div className="flex items-center gap-5 text-[13px] text-ink-secondary">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: "oklch(0.315 0.068 178)" }}
            />
            <span>Income</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: "oklch(0.54 0.088 232)" }}
            />
            <span>Spending</span>
          </span>
        </div>
      </div>

      <div style={{ height }} className="w-full min-w-0">
        {isClient ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 4, bottom: 8 }}
              barGap={6}
            >
              <CartesianGrid
                stroke="oklch(0.205 0.024 195 / 0.09)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                axisLine={{ stroke: "oklch(0.205 0.024 195 / 0.14)" }}
                tickLine={false}
                tick={{ fill: "oklch(0.415 0.022 198)", fontSize: 12 }}
                label={{
                  value: "Month (2026)",
                  position: "insideBottom",
                  offset: -4,
                  fill: "oklch(0.495 0.018 200)",
                  fontSize: 11,
                }}
                height={40}
              />
              <YAxis
                tickFormatter={formatYAxis}
                axisLine={false}
                tickLine={false}
                width={62}
                tick={{ fill: "oklch(0.415 0.022 198)", fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: "oklch(0.205 0.024 195 / 0.04)" }}
                content={<CashflowTooltip currency={currency} />}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="oklch(0.315 0.068 178)"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="spend"
                name="Spending"
                fill="oklch(0.54 0.088 232)"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-[10px] bg-band/50" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
