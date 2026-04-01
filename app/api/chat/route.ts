import { askGroq } from "@/lib/groq";

type ChatBody = {
  question?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatBody;
    const question = body.question?.trim();

    if (!question) {
      return Response.json({ error: "question is required" }, { status: 400 });
    }

    const prompt = [
      "You are MaxxiLearn, a helpful tutor.",
      "Give clear and structured answers.",
      "Use simple language, short sections, and one example when relevant.",
      `Student question: ${question}`
    ].join("\n");

    const result = await askGroq(prompt);

    return Response.json({
      answer: result.text,
      source: result.source
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
