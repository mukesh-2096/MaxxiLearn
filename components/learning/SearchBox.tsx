"use client";

import { useState } from "react";

interface SearchResult {
  title: string;
  description: string;
  icon: string;
}

export function SearchBox() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (searchQuery: string) => {
    setQuery(searchQuery);

    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
      }
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSearch = (topic: string) => {
    handleSearch(topic);
  };

  return (
    <div className="w-full">
      <div className="mt-7 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-1.5 shadow-sm">
        <div className="flex items-center gap-3">
          <input
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Ask anything..."
            className="w-full bg-transparent px-4 py-2 text-sm text-[color:var(--foreground)] outline-none placeholder:text-[color:var(--text-muted)]"
          />
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700"
            aria-label="Send"
          >
            <i className="las la-paper-plane text-base" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Search Results */}
      {query && (
        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500" />
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="text-sm font-semibold text-[color:var(--foreground)]">
                Search Results for "{query}"
              </div>
              <div className="space-y-3">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-4 hover:bg-[color:var(--surface-hover)] transition cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{result.icon}</span>
                      <div className="flex-1">
                        <h3 className="font-semibold text-[color:var(--foreground)]">
                          {result.title}
                        </h3>
                        <p className="mt-1 text-sm text-[color:var(--text-muted)]">
                          {result.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-[color:var(--text-muted)]">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}

      {/* Quick Searches - Show when no query */}
      {!query && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => handleQuickSearch("Explain Newton's Third Law")}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-1.5 text-sm text-[color:var(--foreground)] shadow-sm hover:bg-[color:var(--surface-hover)] transition"
          >
            <i className="las la-question-circle text-sm text-cyan-700" aria-hidden="true" />
            Explain Newton&apos;s Third Law
          </button>
          <button
            type="button"
            onClick={() => handleQuickSearch("Simplify Photosynthesis")}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-1.5 text-sm text-[color:var(--foreground)] shadow-sm hover:bg-[color:var(--surface-hover)] transition"
          >
            <i className="las la-dna text-sm text-violet-700" aria-hidden="true" />
            Simplify Photosynthesis
          </button>
          <button
            type="button"
            onClick={() => handleQuickSearch("Generate a Chemistry Quiz")}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-1.5 text-sm text-[color:var(--foreground)] shadow-sm hover:bg-[color:var(--surface-hover)] transition"
          >
            <i className="las la-clipboard-check text-sm text-amber-700" aria-hidden="true" />
            Generate a Chemistry Quiz
          </button>
          <button
            type="button"
            onClick={() => handleQuickSearch("What is Quadratic Formula?")}
            className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-1.5 text-sm text-[color:var(--foreground)] shadow-sm hover:bg-[color:var(--surface-hover)] transition"
          >
            <i className="las la-book-open text-sm text-sky-700" aria-hidden="true" />
            What is Quadratic Formula?
          </button>
        </div>
      )}
    </div>
  );
}
