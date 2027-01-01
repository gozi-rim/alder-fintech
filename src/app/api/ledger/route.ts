import { NextResponse } from "next/server";
import { readLedger } from "@/lib/ledger-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ledger = await readLedger();
    return NextResponse.json(ledger, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to load your account ledger right now. Please try again." },
      { status: 500 }
    );
  }
}
