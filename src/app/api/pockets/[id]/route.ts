import { NextResponse } from "next/server";
import { z } from "zod";
import { getIsoNow, mutateLedger } from "@/lib/ledger-store";
import { movePocketFundsSchema } from "@/lib/schemas";
import { formatMinor } from "@/lib/money";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = movePocketFundsSchema.safeParse(body);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return NextResponse.json(
      { error: "Enter a valid deposit or withdrawal amount.", fieldErrors: flat.fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const { state, result } = await mutateLedger((draft) => {
      const pocket = draft.pockets.find((p) => p.id === id);
      if (!pocket) {
        return { ok: false as const, status: 404, error: "Pocket not found." };
      }

      if (input.direction === "deposit") {
        const available = draft.balancesMinor[pocket.currency];
        if (input.amountMinor > available) {
          return {
            ok: false as const,
            status: 409,
            error: `Insufficient ${pocket.currency} checking balance (${formatMinor(available, pocket.currency)} available).`,
          };
        }
        draft.balancesMinor[pocket.currency] -= input.amountMinor;
        pocket.balanceMinor += input.amountMinor;
      } else {
        if (input.amountMinor > pocket.balanceMinor) {
          return {
            ok: false as const,
            status: 409,
            error: `Withdrawal exceeds Pocket balance (${formatMinor(pocket.balanceMinor, pocket.currency)}).`,
          };
        }
        pocket.balanceMinor -= input.amountMinor;
        draft.balancesMinor[pocket.currency] += input.amountMinor;
      }

      const seq = draft.nextSeq;
      draft.nextSeq += 1;
      const acctEnding = draft.accountDetails[pocket.currency].accountNumber.slice(-4).trim();
      draft.transactions.unshift({
        id: `tx-${seq}`,
        reference: `ALD-2026-${seq}`,
        merchant: `${pocket.name} Pocket`,
        category: "Pocket",
        direction: input.direction === "deposit" ? "debit" : "credit",
        currency: pocket.currency,
        amountMinor: input.amountMinor,
        dateIso: getIsoNow(),
        status: "Settled",
        rail: "Internal Pocket",
        note: input.direction === "deposit" ? "Moved into Pocket" : "Returned to checking",
        accountEnding: acctEnding,
      });

      return { ok: true as const, status: 200, pocket };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ pocket: result.pocket, ledger: state }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to move funds right now. No balances were changed." },
      { status: 500 }
    );
  }
}
