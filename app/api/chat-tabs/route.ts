import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ChatTab } from "@/models/ChatTab";

type ChatMessageInput = {
  role?: "user" | "assistant";
  content?: string;
  timestamp?: string;
};

type CreateTabBody = {
  title?: string;
  slug?: string;
  firstMessage?: ChatMessageInput;
};

function getSession(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  return token ? verifySessionToken(token) : null;
}

function toResponseTab(tab: {
  _id: Types.ObjectId;
  title: string;
  slug?: string;
  createdAt: Date;
  updatedAt: Date;
  messages: Array<{ role: "user" | "assistant"; content: string; timestamp: Date }>;
}) {
  const safeSlug = tab.slug || `chat-${tab._id.toString().slice(-12)}`;
  return {
    id: tab._id.toString(),
    title: tab.title,
    slug: safeSlug,
    createdAt: tab.createdAt,
    updatedAt: tab.updatedAt,
    messages: tab.messages
  };
}

export async function GET(request: NextRequest) {
  const session = getSession(request);
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();

  const tabs = await ChatTab.find({ userId: session.userId })
    .sort({ updatedAt: -1 })
    .lean<
      Array<{
        _id: Types.ObjectId;
        title: string;
        slug?: string;
        createdAt: Date;
        updatedAt: Date;
        messages: Array<{ role: "user" | "assistant"; content: string; timestamp: Date }>;
      }>
    >();

  return NextResponse.json({ tabs: tabs.map(toResponseTab) });
}

export async function POST(request: NextRequest) {
  const session = getSession(request);
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as CreateTabBody;
  const title = body.title?.trim();
  const slug = body.slug?.trim() || `chat-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const firstMessage = body.firstMessage;
  const messages =
    firstMessage?.content?.trim() && (firstMessage.role === "user" || firstMessage.role === "assistant")
      ? [
          {
            role: firstMessage.role,
            content: firstMessage.content.trim(),
            timestamp: firstMessage.timestamp ? new Date(firstMessage.timestamp) : new Date()
          }
        ]
      : [];

  await connectToDatabase();

  const tab = await ChatTab.create({
    userId: session.userId,
    title,
    slug,
    messages
  });

  return NextResponse.json({
    tab: {
      id: tab._id.toString(),
      title: tab.title,
      slug: tab.slug || slug,
      createdAt: tab.createdAt,
      updatedAt: tab.updatedAt,
      messages: tab.messages
    }
  });
}
