import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ChatTab } from "@/models/ChatTab";

function getSession(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ tabId: string }> }
) {
  const session = getSession(request);
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tabId } = await context.params;
  if (!Types.ObjectId.isValid(tabId)) {
    return NextResponse.json({ error: "Invalid tab id" }, { status: 400 });
  }

  await connectToDatabase();

  const deleted = await ChatTab.findOneAndDelete({
    _id: tabId,
    userId: session.userId
  });

  if (!deleted) {
    return NextResponse.json({ error: "Tab not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
