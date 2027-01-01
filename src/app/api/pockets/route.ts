import { NextResponse } from "next/server";
import { z } from "zod";
import { getIsoNow, mutateLedger } from "@/lib/ledger-store";
import { createPocketSchema } from "@/lib/schemas";
import { formatMinor } from "@/lib/money";

const COLOR_ROTATION = ["accent", "secondary", "positive", "warning"] as const;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = createPocketSchema.safeParse(body);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return NextResponse.json(
      { error: "Review the Pocket details and try again.", fieldErrors: flat.fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const { state, result } = await mutateLedger((draft) => {
      const available = draft.balancesMinor[input.currency];
      if (input.initialDepositMinor > available) {
        return {
          ok: false as const,
          error: `Opening deposit exceeds your available ${input.currency} balance (${formatMinor(available, input.currency)}).`,
        };
      }

      const seq = draft.nextSeq;
      draft.nextSeq += 1;
      const pocketId = `pkt-${seq}`;
      const colorToken = COLOR_ROTATION[draft.pockets.length % COLOR_ROTATION.length];

      const pocket = {
        id: pocketId,
        name: input.name,
        currency: input.currency,
        balanceMinor: input.initialDepositMinor,
        targetMinor: input.targetMinor,
        autoRule: input.autoRule || "Manual deposits",
        colorToken,
      };
      draft.pockets.push(pocket);

      if (input.initialDepositMinor > 0) {
        draft.balancesMinor[input.currency] -= input.initialDepositMinor;
        const acctEnding = draft.accountDetails[input.currency].accountNumber.slice(-4).trim();
        draft.transactions.unshift({
          id: `tx-${seq}`,
          reference: `ALD-2026-${seq}`,
          merchant: `${input.name} Pocket`,
          category: "Pocket",
          direction: "debit",
          currency: input.currency,
          amountMinor: input.initialDepositMinor,
          dateIso: getIsoNow(),
          status: "Settled",
          rail: "Internal Pocket",
          note: "Opening deposit",
          accountEnding: acctEnding,
        });
      }

      return { ok: true as const, pocket };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ pocket: result.pocket, ledger: state }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create this Pocket right now. Please try again." },
      { status: 500 }
    );
  }
}
