import { askGroq } from "@/lib/groq";

type ExplainBody = {
  topic?: string;
  level?: "beginner" | "intermediate" | "advanced";
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ExplainBody;
    const topic = body.topic?.trim();
    const level = body.level ?? "beginner";

    if (!topic) {
      return Response.json({ error: "topic is required" }, { status: 400 });
    }

    const prompt = [
      "You are MaxxiLearn, a friendly study buddy.",
      `Explain the topic for a ${level} learner in a natural chat style.`,
      "Sound like a helpful friend: warm, simple, and encouraging.",
      "Do NOT use rigid textbook sections like 'Short Definition' or 'Key Takeaways' unless user asks.",
      "Keep it concise (about 6-10 lines), use plain English, and include one easy real-life example.",
      "If the user message is short like 'hello', greet naturally first, then help them continue learning.",
      "Avoid weird untranslated quotes/symbols.",
      `User message: ${topic}`
    ].join("\n");

    const result = await askGroq(prompt);

    // Always return success with the explanation (either real or fallback)
    return Response.json({
      explanation: result.text,
      source: result.source
    }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Explain API error:", message);
    // Return error response gracefully
    return Response.json({ error: message }, { status: 500 });
  }
}
