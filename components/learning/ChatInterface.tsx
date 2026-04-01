"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatTab {
  id: string;
  slug: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

type ApiChatTab = {
  id: string;
  slug?: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Array<{ role: "user" | "assistant"; content: string; timestamp: string }>;
};

type ChatInterfaceProps = {
  initialTabSlug?: string;
};

export function ChatInterface({ initialTabSlug }: ChatInterfaceProps) {
  const router = useRouter();
  const [tabs, setTabs] = useState<ChatTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [tabsLoaded, setTabsLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [pendingDeleteTabId, setPendingDeleteTabId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? null;
  const messages = activeTab?.messages ?? [];
  const isLanding = !activeTab;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const loadTabs = async () => {
      try {
        const response = await fetch("/api/chat-tabs", { method: "GET" });
        if (!response.ok) {
          setTabsLoaded(true);
          return;
        }

        const data = (await response.json()) as { tabs?: ApiChatTab[] };
        const loadedTabs: ChatTab[] = (data.tabs || []).map((tab) => ({
          id: tab.id,
          slug: tab.slug || `chat-${tab.id.slice(-12)}`,
          title: tab.title,
          createdAt: new Date(tab.createdAt),
          messages: (tab.messages || []).map((msg, index) => ({
            id: `${tab.id}-${index}-${new Date(msg.timestamp).getTime()}`,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.timestamp)
          }))
        }));

        setTabs(loadedTabs);
      } catch (error) {
        console.error("Failed to load chat tabs:", error);
      } finally {
        setTabsLoaded(true);
      }
    };

    void loadTabs();
  }, []);

  useEffect(() => {
    if (!tabsLoaded) {
      return;
    }

    if (initialTabSlug) {
      const matchedTab = tabs.find(
        (tab) => tab.slug === initialTabSlug || tab.id === initialTabSlug
      );
      if (matchedTab) {
        if (activeTabId !== matchedTab.id) {
          setActiveTabId(matchedTab.id);
        }
      } else {
        setActiveTabId(null);
        router.replace("/dashboard");
      }
      return;
    }

    if (activeTabId && !tabs.some((tab) => tab.id === activeTabId)) {
      setActiveTabId(null);
    }
  }, [tabsLoaded, tabs, initialTabSlug, activeTabId, router]);

  const getTabTitle = (text: string) => {
    const normalized = text.trim();
    if (!normalized) return "New chat";
    return normalized.length > 32 ? `${normalized.slice(0, 32)}...` : normalized;
  };

  const generateTabSlug = () => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `chat-${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
    }
    return `chat-${Math.random().toString(36).slice(2, 14)}`;
  };

  const appendMessageToTab = (tabId: string, nextMessage: Message) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === tabId
          ? {
              ...tab,
              messages: [...tab.messages, nextMessage],
            }
          : tab
      )
    );
  };

  const updateMessageContentInTab = (tabId: string, messageId: string, content: string) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === tabId
          ? {
              ...tab,
              messages: tab.messages.map((message) =>
                message.id === messageId
                  ? {
                      ...message,
                      content
                    }
                  : message
              )
            }
          : tab
      )
    );
  };

  const animateAssistantMessage = async (tabId: string, messageId: string, fullText: string) => {
    const text = fullText || "";
    if (!text) {
      updateMessageContentInTab(tabId, messageId, "");
      return;
    }

    const step = text.length > 1200 ? 8 : text.length > 600 ? 6 : 4;
    const intervalMs = 14;

    await new Promise<void>((resolve) => {
      let index = 0;
      const timer = window.setInterval(() => {
        index = Math.min(index + step, text.length);
        updateMessageContentInTab(tabId, messageId, text.slice(0, index));

        if (index >= text.length) {
          window.clearInterval(timer);
          resolve();
        }
      }, intervalMs);
    });
  };

  const persistMessage = async (tabId: string, message: Message) => {
    try {
      await fetch(`/api/chat-tabs/${tabId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: {
            role: message.role,
            content: message.content,
            timestamp: message.timestamp.toISOString()
          }
        })
      });
    } catch (error) {
      console.error("Failed to persist message:", error);
    }
  };

  const handleSend = async () => {

    if (!input.trim()) return;

    const prompt = input;
    const now = new Date();
    const userMessage: Message = {
      id: `${Date.now()}-u`,
      role: "user",
      content: prompt,
      timestamp: now,
    };

    let workingTabId = activeTabId;

    if (!workingTabId) {
      const nextSlug = generateTabSlug();
      setCreatingChat(true);
      try {
        const createRes = await fetch("/api/chat-tabs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: getTabTitle(prompt),
            slug: nextSlug,
            firstMessage: {
              role: userMessage.role,
              content: userMessage.content,
              timestamp: userMessage.timestamp.toISOString()
            }
          })
        });

        if (!createRes.ok) {
          throw new Error(`Failed to create tab: ${createRes.status}`);
        }

        const created = (await createRes.json()) as { tab?: ApiChatTab };
        if (!created.tab) {
          throw new Error("Tab creation response was empty");
        }

        const newTab: ChatTab = {
          id: created.tab.id,
          slug: created.tab.slug || nextSlug,
          title: created.tab.title,
          createdAt: new Date(created.tab.createdAt),
          messages: (created.tab.messages || []).map((msg, index) => ({
            id: `${created.tab?.id}-${index}-${new Date(msg.timestamp).getTime()}`,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.timestamp)
          }))
        };

        setTabs((prev) => [newTab, ...prev.filter((tab) => tab.id !== newTab.id)]);
        setActiveTabId(newTab.id);
        workingTabId = newTab.id;

        const destinationSlug = newTab.slug || nextSlug;
        if (destinationSlug && destinationSlug !== "undefined") {
          router.push(`/dashboard/${destinationSlug}`);
        }
      } catch (error) {
        console.error("Failed to create chat tab:", error);
        setCreatingChat(false);
        return;
      }

      setCreatingChat(false);
    } else {
      appendMessageToTab(workingTabId, userMessage);
      void persistMessage(workingTabId, userMessage);
    }

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: prompt }),
      });

      const data = await response.json();

      const assistantText =
        data.explanation || data.error || "Sorry, I couldn't generate a response. Please try again.";
      const assistantTimestamp = new Date();
      const assistantMessageId = `${Date.now()}-a`;

      const assistantMessage: Message = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: assistantTimestamp,
      };

      if (workingTabId) {
        appendMessageToTab(workingTabId, assistantMessage);
        setLoading(false);
        await animateAssistantMessage(workingTabId, assistantMessageId, assistantText);
        await persistMessage(workingTabId, {
          ...assistantMessage,
          content: assistantText
        });
      }
    } catch (error) {
      const errorText =
        error instanceof Error ? error.message : "An unexpected error occurred";
      console.error("Chat Error:", errorText);

      const errorContent = "An error occurred while processing your request. Please try again.";
      const errorTimestamp = new Date();
      const errorMessageId = `${Date.now()}-e`;

      const errorMessage: Message = {
        id: errorMessageId,
        role: "assistant",
        content: "",
        timestamp: errorTimestamp,
      };

      if (workingTabId) {
        appendMessageToTab(workingTabId, errorMessage);
        setLoading(false);
        await animateAssistantMessage(workingTabId, errorMessageId, errorContent);
        await persistMessage(workingTabId, {
          ...errorMessage,
          content: errorContent
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setActiveTabId(null);
    setInput("");
    router.push("/dashboard");
  };

  const handleDeleteTab = async (tabId: string) => {
    try {
      const response = await fetch(`/api/chat-tabs/${tabId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        return;
      }

      setTabs((prev) => {
        const next = prev.filter((tab) => tab.id !== tabId);
        if (activeTabId === tabId) {
          setActiveTabId(null);
          router.push("/dashboard");
        }
        return next;
      });
    } catch (error) {
      console.error("Failed to delete tab:", error);
    }
  };

  const requestDeleteTab = (tabId: string) => {
    setPendingDeleteTabId(tabId);
  };

  const cancelDeleteTab = () => {
    setPendingDeleteTabId(null);
  };

  const confirmDeleteTab = async () => {
    if (!pendingDeleteTabId) {
      return;
    }
    const tabId = pendingDeleteTabId;
    setPendingDeleteTabId(null);
    await handleDeleteTab(tabId);
  };

  const handleQuickAction = (action: string, submit = false) => {
    setInput(action);
    if (submit) {
      setTimeout(() => {
        void handleSend();
      }, 0);
    }
  };

  const handleCopyMessage = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => {
        setCopiedMessageId((current) => (current === messageId ? null : current));
      }, 1200);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  const formatContent = (content: string) =>
    content.replace(/\*\*/g, "").replace(/\r/g, "").trim();

  const getHistoryGroupLabel = (date: Date) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffDays = Math.floor((today.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const groupedHistory = tabs.reduce<Record<string, ChatTab[]>>((acc, tab) => {
    const label = getHistoryGroupLabel(tab.createdAt);
    if (!acc[label]) {
      acc[label] = [];
    }
    acc[label].push(tab);
    return acc;
  }, {});

  const historyGroupOrder = Object.keys(groupedHistory).sort((a, b) => {
    const rank = (label: string) => {
      if (label === "Today") return 0;
      if (label === "Yesterday") return 1;
      return 2;
    };

    const rankDiff = rank(a) - rank(b);
    if (rankDiff !== 0) return rankDiff;

    if (a === "Today" || a === "Yesterday") return 0;
    return b.localeCompare(a);
  });

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-transparent pt-20">
      {isSidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="absolute inset-0 z-10 bg-transparent"
          onClick={() => setIsSidebarOpen(false)}
        />
      ) : null}

      <div className="fixed left-6 top-16 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsSidebarOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-(--border) bg-(--surface) text-foreground shadow-sm hover:bg-(--surface-soft)"
          aria-label="Toggle sidebar"
        >
          <i className="las la-bars text-base" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={startNewChat}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-(--border) bg-(--surface) text-foreground shadow-sm hover:bg-(--surface-soft)"
          aria-label="New chat"
        >
          <i className="las la-plus text-base" aria-hidden="true" />
        </button>
      </div>

      {/* Sidebar overlay background */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/30" onClick={() => setIsSidebarOpen(false)} />
      )}
      <aside
        className={`fixed left-0 top-0 z-40 h-full w-72 rounded-r-2xl border-r border-(--border) bg-(--surface) p-4 shadow-2xl transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mt-12 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">History</h3>
          <span className="rounded-full bg-(--surface-soft) px-2 py-0.5 text-xs text-(--text-muted)">{tabs.length}</span>
        </div>
        <div className="mt-3 flex-1 overflow-y-auto pr-1">
          {tabs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-(--border) bg-(--surface-soft) px-3 py-4 text-xs text-(--text-muted)">
              No chat history yet.
            </p>
          ) : (
            historyGroupOrder.map((groupLabel) => (
              <div key={groupLabel} className="mb-4">
                <p className="px-2 py-1 text-xs font-semibold text-(--text-muted)">{groupLabel}</p>
                <div className="mt-1 space-y-1">
                  {groupedHistory[groupLabel].map((tab) => (
                    <div
                      key={tab.id}
                      className={`group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition ${
                        activeTabId === tab.id
                          ? "bg-cyan-500/12 text-cyan-300"
                          : "text-foreground hover:bg-(--surface-soft)"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTabId(tab.id);
                          setIsSidebarOpen(false);
                          router.push(`/dashboard/${tab.slug}`);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-[15px] font-medium">{tab.title}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteTab(tab.id)}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-(--text-muted) opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                        aria-label="Delete tab"
                      >
                        <i className="las la-trash text-sm" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      <div className="flex h-full w-full flex-col">
        {isLanding ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6">
            <h2 className="text-center text-5xl font-black tracking-tight text-foreground">What do you want to learn?</h2>

            <div className="mt-8 w-full max-w-3xl rounded-3xl border border-(--border) bg-(--surface) p-4 shadow-sm">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder="Ask anything to learn"
                className="w-full bg-transparent px-1 py-2 text-lg text-foreground outline-none placeholder:text-(--text-muted)"
                disabled={loading || creatingChat}
              />

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-(--text-muted) hover:bg-(--surface-soft)"
                  aria-label="Attach"
                >
                  <i className="las la-paperclip text-lg" aria-hidden="true" />
                </button>
                <button
                  onClick={() => void handleSend()}
                  disabled={loading || creatingChat || !input.trim()}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500 text-white transition hover:bg-cyan-400 disabled:opacity-50"
                  aria-label="Send message"
                >
                  <i className="las la-arrow-up text-base" aria-hidden="true" />
                </button>
              </div>
              {creatingChat ? (
                <p className="mt-2 px-1 text-xs text-(--text-muted)">Creating chat...</p>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto bg-transparent px-4 pb-44 pt-20 sm:px-8">
              <div className="mx-auto w-full max-w-4xl space-y-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex w-full ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div className={`flex items-start gap-3 ${message.role === "user" ? "max-w-[64%]" : "max-w-[74%]"}`}>
              <div
                className={`rounded-2xl px-5 py-4 transition-all ${
                  message.role === "user"
                    ? "bg-(--surface-soft) text-foreground rounded-tr-md"
                    : "text-foreground"
                }`}
              >
                <p className="text-sm leading-7 whitespace-pre-wrap">
                  {formatContent(message.content)}
                </p>
                <span
                  className={`mt-2 block text-[11px] ${
                    message.role === "user"
                      ? "text-(--text-muted)"
                      : "text-(--text-muted)"
                  }`}
                >
                  {message.timestamp
                    .toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })
                    .toLowerCase()}
                </span>
                {message.role === "assistant" ? (
                  <button
                    type="button"
                    onClick={() => void handleCopyMessage(message.id, formatContent(message.content))}
                    className="mt-2 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-(--text-muted) transition hover:bg-(--surface-soft) hover:text-foreground"
                    aria-label="Copy this response"
                  >
                    <i className="las la-copy text-sm" aria-hidden="true" />
                    {copiedMessageId === message.id ? "Copied" : "Copy"}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[74%]">
              <div className="rounded-2xl px-5 py-4 text-foreground">
                <div className="flex gap-2">
                  <div className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce" />
                  <div
                    className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  />
                  <div
                    className="h-2 w-2 rounded-full bg-cyan-500 animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
              </div>
      </div>

            {/* ...existing code... */}
          </>
        )}

        {/* Fixed bottom search bar and disclaimer */}
        {!isLanding ? (
          <div className="fixed bottom-0 left-0 w-full z-40 bg-transparent">
            <div className="mx-auto w-full max-w-3xl px-4 pb-2">
              <div className="flex items-center gap-3 rounded-3xl border border-(--border) bg-(--surface) p-2 shadow-sm">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder="Ask anything to learn"
                  className="w-full bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-(--text-muted)"
                  disabled={loading || creatingChat}
                />
                <button
                  onClick={() => void handleSend()}
                  disabled={loading || creatingChat || !input.trim()}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500 text-white transition hover:bg-cyan-400 disabled:opacity-50"
                  aria-label="Send message"
                >
                  <i className="las la-paper-plane text-base" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1 text-center text-xs text-(--text-muted)">
                MaxxiLearn can make mistakes. use it for reference only.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {pendingDeleteTabId ? (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm rounded-2xl border border-(--border) bg-(--surface) p-5 shadow-2xl">
            <h3 className="text-base font-semibold text-foreground">Delete this tab?</h3>
            <p className="mt-2 text-sm text-(--text-muted)">
              This action will remove the tab and its messages from history.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={cancelDeleteTab}
                className="rounded-lg border border-(--border) bg-(--surface-soft) px-3 py-2 text-sm text-foreground transition hover:bg-(--surface)"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDeleteTab()}
                className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
