import { askGroq } from "@/lib/groq";

type QuizBody = {
  topic?: string;
  count?: number;
  format?: "mcq" | "short";
};

type QuizQuestion = {
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
};

type QuizPayload = {
  topic: string;
  questions: QuizQuestion[];
};

function safeParseQuiz(rawText: string, fallbackTopic: string): QuizPayload {
  const trimmed = rawText.trim();

  try {
    const parsed = JSON.parse(trimmed) as QuizPayload;
    if (Array.isArray(parsed.questions)) {
      return parsed;
    }
  } catch {
    // Try fenced JSON as a fallback.
  }

  const match = trimmed.match(/```json\s*([\s\S]*?)```/i);
  if (match) {
    try {
      const parsed = JSON.parse(match[1]) as QuizPayload;
      if (Array.isArray(parsed.questions)) {
        return parsed;
      }
    } catch {
      // Ignore and use deterministic fallback below.
    }
  }

  return {
    topic: fallbackTopic,
    questions: [
      {
        question: `What is the main goal of learning ${fallbackTopic}?`,
        options: ["Memorization only", "Understanding and application", "Skipping practice", "Avoiding feedback"],
        answer: "Understanding and application",
        explanation: "Conceptual understanding helps you apply knowledge in new situations."
      }
    ]
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuizBody;
    const topic = body.topic?.trim();
    const count = Math.min(Math.max(body.count ?? 5, 1), 10);
    const format = body.format ?? "mcq";

    if (!topic) {
      return Response.json({ error: "topic is required" }, { status: 400 });
    }

    const prompt = [
      "You are MaxxiLearn quiz generator.",
      `Generate ${count} ${format.toUpperCase()} practice questions for this topic: ${topic}.`,
      "Return strict JSON only. No markdown.",
      "Use shape: {\"topic\": string, \"questions\": [{\"question\": string, \"options\": string[] (only for mcq), \"answer\": string, \"explanation\": string}] }"
    ].join("\n");

    const result = await askGroq(prompt);
    const parsed = safeParseQuiz(result.text, topic);

    return Response.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
