import { NextResponse } from "next/server";
import { z } from "zod";
import { getIsoNow, mutateLedger } from "@/lib/ledger-store";
import { createTransferSchema } from "@/lib/schemas";
import { formatMinor } from "@/lib/money";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = createTransferSchema.safeParse(body);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return NextResponse.json(
      { error: "Check the highlighted transfer fields.", fieldErrors: flat.fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const { state, result } = await mutateLedger((draft) => {
      const currentBalance = draft.balancesMinor[input.fromCurrency];
      if (input.amountMinor > currentBalance) {
        return {
          ok: false as const,
          error: `Insufficient ${input.fromCurrency} balance (${formatMinor(currentBalance, input.fromCurrency)} available).`,
        };
      }

      draft.balancesMinor[input.fromCurrency] = currentBalance - input.amountMinor;
      const seq = draft.nextSeq;
      draft.nextSeq += 1;

      const acctEnding = draft.accountDetails[input.fromCurrency].accountNumber.slice(-4).trim();
      const tx = {
        id: `tx-${seq}`,
        reference: `ALD-2026-${seq}`,
        merchant: input.recipientName,
        category: "Transfer" as const,
        direction: "debit" as const,
        currency: input.fromCurrency,
        amountMinor: input.amountMinor,
        dateIso: getIsoNow(),
        status: input.rail === "ACH" ? ("Pending" as const) : ("Settled" as const),
        rail: input.rail,
        note: input.note || `Transfer to ${input.recipientAccount}`,
        accountEnding: acctEnding,
      };
      draft.transactions.unshift(tx);

      const series = draft.cashflowByCurrency[input.fromCurrency];
      if (series.length > 0) {
        series[series.length - 1].spendMinor += input.amountMinor;
      }

      return { ok: true as const, transaction: tx };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ transaction: result.transaction, ledger: state }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not complete this transfer. Your balance was not changed." },
      { status: 500 }
    );
  }
}
