"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

type ChatBoxProps = {
  title: string;
  endpoint: "/api/chat" | "/api/explain";
  placeholder: string;
  submitLabel?: string;
};

export function ChatBox({
  title,
  endpoint,
  placeholder,
  submitLabel = "Send"
}: ChatBoxProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!input.trim() || loading) {
      return;
    }

    const userMessage: Message = {
      role: "user",
      text: input.trim()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const body = endpoint === "/api/chat" ? { question: userMessage.text } : { topic: userMessage.text, level: "beginner" };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = (await response.json()) as { answer?: string; explanation?: string };
      const replyText = data.answer ?? data.explanation ?? "No response generated.";

      setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Could not process your request: ${message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold text-slate-900">{title}</h2>
      <div className="mb-4 max-h-72 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3">
        {messages.length === 0 ? (
          <p className="text-sm text-slate-500">Ask your first question to start learning.</p>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-xl p-3 text-sm leading-relaxed ${
                message.role === "user" ? "bg-emerald-100 text-emerald-950" : "bg-white text-slate-800"
              }`}
            >
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide opacity-70">{message.role}</span>
              {message.text}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-emerald-500 transition focus:ring"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Thinking..." : submitLabel}
        </button>
      </form>
    </section>
  );
}
