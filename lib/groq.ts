const DEFAULT_MODEL = process.env.GROQ_MODEL ?? "llama-3.1-8b-instant";

type GroqMessage = {
  role: "user" | "assistant";
  content: string;
};

type GroqTextResponse = {
  text: string;
  source: "groq" | "fallback";
};

function createFallbackResponse(prompt: string): string {
  const normalized = prompt.toLowerCase();

  // Topic-specific responses
  const topicResponses: Record<string, string> = {
    "hello|hi|hey": "👋 Hello! Welcome to MaxxiLearn! I'm your AI learning companion. You can ask me about any topic, and I'll provide clear explanations, solve your doubts, or even generate quizzes. What would you like to learn about today?",
    
    "newton|law|motion": "📚 **Newton's Laws of Motion**\n\nNewton's three laws describe how objects move:\n1. **First Law**: An object at rest stays at rest unless acted upon by a force\n2. **Second Law**: Force = Mass × Acceleration (F=ma)\n3. **Third Law**: For every action, there is an equal and opposite reaction\n\nReal-world example: When you jump, you push down on Earth, and Earth pushes up on you with equal force, propelling you upward.",
    
    "photosynthesis": "🌱 **Photosynthesis Simplified**\n\nPhotosynthesis is how plants make their own food using sunlight!\n\n**The Process:**\n- Plants take water from soil and CO₂ from air\n- Sunlight powers the reaction\n- Creates glucose (sugar for energy) and releases oxygen\n\n**Formula:** 6CO₂ + 6H₂O + sunlight → C₆H₁₂O₆ + 6O₂\n\n**Why it matters:** This is how oxygen gets into our atmosphere, and it's the base of most food chains!",
    
    "quiz": "📝 **Quiz Generator**\n\nI can create quizzes on any topic! Try asking me to 'Generate a quiz on [topic]' and I'll create:\n- Multiple choice questions\n- Short answer prompts\n- Quick knowledge checks\n\nExample: 'Generate a chemistry quiz' or 'Create biology questions on cells'",
    
    "quadratic": "📐 **Quadratic Formula**\n\nThe quadratic formula solves equations of the form: ax² + bx + c = 0\n\n**Formula:** x = (-b ± √(b² - 4ac)) / 2a\n\n**Example:** For 2x² + 5x + 3 = 0\n- a=2, b=5, c=3\n- x = (-5 ± √(25-24)) / 4 = (-5 ± 1) / 4\n- Solutions: x = -1 or x = -1.5",
  };

  // Check for matching topics
  for (const [key, response] of Object.entries(topicResponses)) {
    const keywords = key.split("|");
    if (keywords.some(k => normalized.includes(k))) {
      return response;
    }
  }

  // Generic fallback
  if (normalized.includes("quiz")) {
    return JSON.stringify(
      {
        topic: "general",
        questions: [
          {
            question: "What is one way to improve active learning?",
            options: ["Passive reading", "Self-testing", "Skipping practice", "Avoiding revision"],
            answer: "Self-testing",
            explanation: "Self-testing helps you retrieve information and identify weak spots."
          }
        ]
      },
      null,
      2
    );
  }

  return [
    "📖 **Learning Assistant Response**",
    "",
    "I'm processing your question. Here's a structured approach to learning:",
    "",
    "1. **Understand the basics** - Break the topic into simple parts",
    "2. **Learn with examples** - See real-world applications",
    "3. **Test yourself** - Answer questions to check understanding",
    "4. **Review & Improve** - Go back over what you missed",
    "",
    "💡 Try asking about: Physics, Chemistry, Biology, Mathematics, or any other topic!"
  ].join("\n");
}

export async function askGroq(prompt: string, messages: GroqMessage[] = []): Promise<GroqTextResponse> {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    console.warn("GROQ_API_KEY is not set, using fallback response");
    return {
      text: createFallbackResponse(prompt),
      source: "fallback"
    };
  }

  try {
    console.log(`[Groq] Calling API with model: ${model}`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        max_tokens: 1200,
        temperature: 0.7,
        messages: [
          ...messages.map((entry) => ({
            role: entry.role,
            content: entry.content
          })),
          {
            role: "user",
            content: prompt
          }
        ]
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Groq] API error (${response.status}):`, errorText);
      
      // Try to parse the error for better logging
      try {
        const errorData = JSON.parse(errorText);
        console.error("[Groq] Error details:", errorData);
      } catch {
        // If not JSON, just log the text
      }
      
      return {
        text: createFallbackResponse(prompt),
        source: "fallback"
      };
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = data.choices?.[0]?.message?.content?.trim();

    if (!text) {
      console.warn("[Groq] Empty response received, using fallback");
      return {
        text: createFallbackResponse(prompt),
        source: "fallback"
      };
    }

    console.log("[Groq] Successfully got response");
    return {
      text,
      source: "groq"
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        console.error("[Groq] Request timeout");
      } else {
        console.error("[Groq] Request error:", error.message);
      }
    } else {
      console.error("[Groq] Unknown error:", error);
    }
    
    // Return fallback on any error
    return {
      text: createFallbackResponse(prompt),
      source: "fallback"
    };
  }
}
