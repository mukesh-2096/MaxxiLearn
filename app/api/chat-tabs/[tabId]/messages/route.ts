import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ChatTab } from "@/models/ChatTab";

type MessageBody = {
  message?: {
    role?: "user" | "assistant";
    content?: string;
    timestamp?: string;
  };
};

function getSession(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

export async function POST(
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

  const body = (await request.json()) as MessageBody;
  const message = body.message;

  if (!message?.content?.trim() || (message.role !== "user" && message.role !== "assistant")) {
    return NextResponse.json({ error: "Valid message is required" }, { status: 400 });
  }

  await connectToDatabase();

  const updated = await ChatTab.findOneAndUpdate(
    { _id: tabId, userId: session.userId },
    {
      $push: {
        messages: {
          role: message.role,
          content: message.content.trim(),
          timestamp: message.timestamp ? new Date(message.timestamp) : new Date()
        }
      }
    },
    { returnDocument: "after" }
  ).lean<{ _id: Types.ObjectId; updatedAt: Date } | null>();

  if (!updated) {
    return NextResponse.json({ error: "Tab not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id: updated._id.toString(), updatedAt: updated.updatedAt });
}
