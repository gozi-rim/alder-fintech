import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateLedger } from "@/lib/ledger-store";
import { updateCardSchema } from "@/lib/schemas";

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

  const parsed = updateCardSchema.safeParse(body);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return NextResponse.json(
      { error: "Review the card setting values.", fieldErrors: flat.fieldErrors },
      { status: 400 }
    );
  }

  const patch = parsed.data;

  try {
    const { state, result } = await mutateLedger((draft) => {
      const card = draft.cards.find((c) => c.id === id);
      if (!card) {
        return { ok: false as const, error: "Card not found." };
      }

      if (patch.frozen !== undefined) card.frozen = patch.frozen;
      if (patch.onlinePayments !== undefined) card.onlinePayments = patch.onlinePayments;
      if (patch.contactless !== undefined) card.contactless = patch.contactless;
      if (patch.international !== undefined) card.international = patch.international;
      if (patch.monthlyLimitMinor !== undefined) card.monthlyLimitMinor = patch.monthlyLimitMinor;

      return { ok: true as const, card };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json({ card: result.card, ledger: state }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save card controls right now. Please try again." },
      { status: 500 }
    );
  }
}
