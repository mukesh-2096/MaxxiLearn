"use client";

import { useState } from "react";

type QuizQuestion = {
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
};

type QuizResponse = {
  topic: string;
  questions: QuizQuestion[];
};

export function QuizCard() {
  const [topic, setTopic] = useState("JavaScript basics");
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [error, setError] = useState("");

  async function generateQuiz() {
    if (!topic.trim() || loading) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ topic: topic.trim(), count: 5, format: "mcq" })
      });

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = (await response.json()) as QuizResponse;
      setQuiz(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-lg font-semibold text-slate-900">AI Quiz Generator</h2>
      <p className="mb-4 text-sm text-slate-600">Generate quick practice questions from any topic.</p>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 transition focus:ring"
          placeholder="Enter topic (e.g. React hooks)"
        />
        <button
          type="button"
          onClick={generateQuiz}
          disabled={loading}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Generating..." : "Generate Quiz"}
        </button>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      {quiz ? (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Topic: {quiz.topic}</h3>
          {quiz.questions.map((question, index) => (
            <article key={`${question.question}-${index}`} className="rounded-xl border border-slate-200 p-4">
              <p className="mb-2 text-sm font-semibold text-slate-900">
                {index + 1}. {question.question}
              </p>
              {question.options ? (
                <ul className="mb-2 space-y-1 text-sm text-slate-700">
                  {question.options.map((option) => (
                    <li key={option}>- {option}</li>
                  ))}
                </ul>
              ) : null}
              <p className="text-sm text-emerald-700">
                <span className="font-semibold">Answer:</span> {question.answer}
              </p>
              {question.explanation ? <p className="mt-1 text-sm text-slate-600">{question.explanation}</p> : null}
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
