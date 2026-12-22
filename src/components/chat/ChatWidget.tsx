"use client";

import axios from "axios";
import {
  HeartHandshake,
  MessageCircle,
  Send,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  role: ChatRole;
  content: string;
}

interface ChatResponse {
  reply: string;
}

const WELCOME_MESSAGE =
  "Hi! I can answer basic questions about blood donation, such as eligibility, preparation, the donation process and aftercare. What would you like to know?";

const QUICK_QUESTIONS = [
  "Who can donate blood?",
  "How to prepare before donating?",
  "What happens during donation?",
  "Aftercare tips",
];

const RATE_LIMIT_MESSAGE =
  "You are sending messages too fast. Please wait a moment.";
const UNAVAILABLE_MESSAGE =
  "Sorry, the assistant is not available right now. Please try again in a moment.";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [isWaiting, setIsWaiting] = useState(false);
  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, isWaiting, messages]);

  async function sendMessage(content: string) {
    const trimmedContent = content.trim();
    if (!trimmedContent || isWaiting) {
      return;
    }

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmedContent,
    };
    const conversation = [
      ...messages.slice(1),
      userMessage,
    ].slice(-10);

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInput("");
    setIsWaiting(true);

    try {
      const response = await axios.post<ChatResponse>(
        `${process.env.NEXT_PUBLIC_API_URL}/api/chat`,
        { messages: conversation },
        { timeout: 40_000 },
      );

      if (typeof response.data.reply !== "string") {
        throw new Error("The chat response did not include a reply.");
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        { role: "assistant", content: response.data.reply },
      ]);
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.status === 429
          ? RATE_LIMIT_MESSAGE
          : UNAVAILABLE_MESSAGE;

      setMessages((currentMessages) => [
        ...currentMessages,
        { role: "assistant", content: errorMessage },
      ]);
    } finally {
      setIsWaiting(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-6 right-4 z-[60] flex flex-col items-end sm:right-6">
      {isOpen && (
        <section
          role="dialog"
          aria-label="Blood Donation Assistant"
          className="mb-4 flex h-[min(500px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20"
        >
          <header className="flex shrink-0 items-center gap-3 bg-red-600 px-4 py-3 text-white">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <HeartHandshake aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-semibold">
                Blood Donation Assistant
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-red-100">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-green-300"
                />
                Online
              </p>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>

          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3"
          >
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3 py-2 ${
                    message.role === "user"
                      ? "rounded-br-md bg-red-600 text-white"
                      : "rounded-bl-md bg-white text-slate-800 shadow-sm ring-1 ring-slate-200"
                  }`}
                >
                  {message.role === "user" ? (
                    <p className="whitespace-pre-wrap text-sm leading-5">
                      {message.content}
                    </p>
                  ) : (
                    <div className="text-sm leading-5 [&_a]:text-red-700 [&_a]:underline [&_li]:ml-4 [&_li]:pl-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_p]:my-1 [&_strong]:font-semibold [&_ul]:my-2 [&_ul]:list-disc">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && !isWaiting && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void sendMessage(question)}
                    className="rounded-full border border-red-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {isWaiting && (
              <div className="flex justify-start">
                <div
                  role="status"
                  aria-label="Assistant is typing"
                  className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-3 py-3 shadow-sm ring-1 ring-slate-200"
                >
                  <span className="size-1.5 animate-bounce rounded-full bg-slate-400" />
                  <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          <div className="shrink-0 border-t border-slate-200 bg-white px-3 pb-2 pt-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                maxLength={500}
                disabled={isWaiting}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about blood donation..."
                aria-label="Your message"
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 disabled:bg-slate-100"
              />
              <button
                type="submit"
                disabled={isWaiting || !input.trim()}
                aria-label="Send message"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send aria-hidden="true" className="size-4" />
              </button>
            </form>
            <p className="mt-2 text-[10px] leading-4 text-slate-500">
              This chatbot gives general information only. For personal medical
              advice, please consult a doctor or healthcare professional.
            </p>
          </div>
        </section>
      )}

      <button
        type="button"
        aria-label={isOpen ? "Close chat" : "Open chat"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex size-14 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-950/30 transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
      >
        {isOpen ? (
          <X aria-hidden="true" className="size-6" />
        ) : (
          <MessageCircle aria-hidden="true" className="size-6" />
        )}
      </button>
    </div>
  );
}
