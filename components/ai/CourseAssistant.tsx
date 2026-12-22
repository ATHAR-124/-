"use client";

import { useState } from "react";
import { getCsrfToken } from "@/lib/client-csrf";

type ChatMessage = { role: "user" | "assistant"; content: string };

export default function CourseAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setError(null);
    setLoading(true);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);

    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
        body: JSON.stringify({ message: text, conversationId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "حدث خطأ");

      setConversationId(data.conversationId);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-right"
      >
        <span className="flex items-center gap-2 font-bold text-ink-900">
          <span className="text-brand-400">✦</span> مساعد أثر
        </span>
        <span className="text-xs text-ink-500">{open ? "إغلاق" : "اسأل عن الكورسات"}</span>
      </button>

      {open ? (
        <div className="border-t border-white/[0.07] p-5">
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs leading-6 text-ink-500">
            محادثتك مع المساعد تُحفظ وتُراجع بواسطة مالك المنصة لتحسين الخدمة.
          </p>

          <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
            {messages.length === 0 ? (
              <p className="py-4 text-center text-sm text-ink-400">اكتب سؤالك عن الكورسات أو اقتراحك هنا.</p>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`whitespace-pre-line rounded-xl px-3 py-2 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-white/[0.06] text-ink-700"
                      : "border border-brand-400/20 bg-brand-500/[0.08] text-ink-700"
                  }`}
                >
                  {message.content}
                </div>
              ))
            )}
            {loading ? <p className="text-xs text-ink-400">المساعد بيكتب...</p> : null}
          </div>

          {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

          <div className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
              maxLength={2000}
              placeholder="اكتب رسالتك..."
              className="min-w-0 flex-1"
            />
            <button type="button" onClick={() => void send()} disabled={loading} className="btn-primary shrink-0">
              إرسال
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
