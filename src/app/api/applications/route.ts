import { NextResponse } from "next/server";
import { z } from "zod";
import { getIsoNow, mutateLedger } from "@/lib/ledger-store";
import { accountApplicationSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = accountApplicationSchema.safeParse(body);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return NextResponse.json(
      { error: "Review the highlighted fields before continuing.", fieldErrors: flat.fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const { result } = await mutateLedger((draft) => {
      const seq = draft.nextSeq;
      draft.nextSeq += 1;
      const application = {
        id: `app-${seq}`,
        reference: `ALD-2026-${seq}`,
        accountType: input.accountType,
        fullName: input.fullName,
        email: input.email,
        country: input.country,
        primaryCurrency: input.primaryCurrency,
        cardFinish: input.cardFinish,
        createdAtIso: getIsoNow(),
      };
      draft.applications.unshift(application);
      return application;
    });

    return NextResponse.json({ application: result }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit your application right now. Please try again." },
      { status: 500 }
    );
  }
}
