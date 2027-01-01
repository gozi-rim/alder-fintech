import { NextResponse } from "next/server";
import { z } from "zod";
import { computeFxQuote } from "@/lib/fx";
import { fxQuoteQuerySchema } from "@/lib/schemas";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawFrom = (searchParams.get("from") ?? "USD").toUpperCase();
  const rawTo = (searchParams.get("to") ?? "NGN").toUpperCase();
  const rawAmount = searchParams.get("amountMinor") ?? "100000";
  const amountNum = Number(rawAmount);

  const parsed = fxQuoteQuerySchema.safeParse({
    from: rawFrom,
    to: rawTo,
    amountMinor: Number.isFinite(amountNum) ? Math.trunc(amountNum) : -1,
  });

  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return NextResponse.json(
      { error: "Enter a valid currency pair and positive amount.", fieldErrors: flat.fieldErrors },
      { status: 400 }
    );
  }

  const quote = computeFxQuote(parsed.data.from, parsed.data.to, parsed.data.amountMinor);
  return NextResponse.json(quote, { status: 200 });
}
