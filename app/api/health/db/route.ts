import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();

    const pingResult = await mongoose.connection.db?.admin().ping();
    const isConnected =
      mongoose.connection.readyState === 1 && pingResult?.ok === 1;

    return NextResponse.json(
      { ok: isConnected },
      { status: isConnected ? 200 : 503 }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
