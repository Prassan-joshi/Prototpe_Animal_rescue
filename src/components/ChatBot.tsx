"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MessageSquare, X, Send, Bot, User, Sparkles, AlertCircle, Phone, ArrowRight } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: "init-1",
    role: "assistant",
    content: `Hello! I am your **Animal Rescue AI Assistant** 🐾

I can help answer questions about handling injured animals, first-aid safety, submitting a rescue ticket, or finding emergency contacts in Pune.

What animal do you need help with right now?`,
    timestamp: "Just now",
  },
];

const SUGGESTED_QUESTIONS = [
  "Found an injured dog, what to do?",
  "Kitten stuck in a drain",
  "Emergency rescue phone numbers in Pune",
  "How do I submit a rescue ticket?",
  "Found a snake or wild animal",
];

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (userText?: string) => {
    const textToSend = (userText || input).trim();
    if (!textToSend || isTyping) return;

    const userMessage: Message = {
      id: "usr-" + Date.now(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!userText) setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      const replyContent =
        data.reply ||
        "I'm here to assist you with animal rescue coordination. If this is an urgent life-threatening case, please contact Pune rescue organisations directly.";

      const assistantMessage: Message = {
        id: "ast-" + Date.now(),
        role: "assistant",
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          role: "assistant",
          content:
            "I experienced a network error reaching the assistant service. For urgent cases, please use our **Report an animal** wizard or call the verified directory.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open AI Rescue Chatbot"
            className="group flex items-center gap-2.5 bg-primary hover:bg-primary-deep text-white px-5 py-3.5 rounded-full shadow-2xl transition-all duration-200 transform hover:scale-105 active:scale-95 border-2 border-white/20"
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#9fd3b4] rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#9fd3b4] rounded-full" />
            </div>
            <span className="font-bold text-[15px] tracking-tight pr-1">
              Ask AI Assistant
            </span>
          </button>
        </div>
      )}

      {/* Chat Window Dialog */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] sm:w-[420px] h-[580px] max-h-[88vh] bg-surface rounded-[24px] shadow-2xl border border-border flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-[#193b2d] text-white p-4 flex items-center justify-between border-b border-[#244d3b]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#244d3b] border border-[#9fd3b4]/40 flex items-center justify-center text-[#9fd3b4]">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[16px] text-white tracking-tight flex items-center gap-1.5">
                  <span>Rescue AI Assistant</span>
                  <span className="w-2 h-2 rounded-full bg-[#9fd3b4] inline-block" />
                </h3>
                <p className="text-[#b9cdc1] text-xs">
                  Advisory triage & emergency guidance
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors"
              aria-label="Close Chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Suggestion Chips Bar */}
          <div className="bg-[#f0f4f1] border-b border-border p-2.5 overflow-x-auto flex gap-2 shrink-0 scrollbar-none">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="whitespace-nowrap text-xs font-semibold bg-surface border border-border hover:border-primary text-primary-deep px-3 py-1.5 rounded-full transition-colors shrink-0 shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-bg">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 ${
                      isUser
                        ? "bg-primary text-white"
                        : "bg-primary-tint text-primary-deep border border-[#b8c7bc]"
                    }`}
                  >
                    {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`max-w-[82%] space-y-1 ${isUser ? "items-end" : "items-start"}`}>
                    <div
                      className={`p-3.5 rounded-[18px] text-[14px] leading-relaxed shadow-xs ${
                        isUser
                          ? "bg-primary text-on-primary rounded-tr-xs"
                          : "bg-surface text-ink border border-border rounded-tl-xs whitespace-pre-line"
                      }`}
                    >
                      {m.content}
                    </div>
                    <span className="text-[11px] text-muted px-1.5 block">
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-2 text-muted text-xs p-2">
                <div className="w-6 h-6 rounded-full bg-primary-tint flex items-center justify-center text-primary">
                  <Sparkles className="w-3 h-3 animate-spin" />
                </div>
                <span>AI assistant is thinking...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Navigation Short-links inside chat */}
          <div className="bg-surface px-3 py-1.5 border-t border-border flex items-center justify-between text-xs font-semibold">
            <Link
              href="/report"
              onClick={() => setIsOpen(false)}
              className="text-primary hover:underline flex items-center gap-1"
            >
              <span>Report an animal</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              href="/directory"
              onClick={() => setIsOpen(false)}
              className="text-muted hover:text-ink flex items-center gap-1"
            >
              <Phone className="w-3 h-3 text-primary" />
              <span>Pune Helplines</span>
            </Link>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-surface border-t border-border flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about an animal in need..."
              className="flex-1 bg-bg border border-border-input rounded-btn px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="bg-primary hover:bg-primary-deep disabled:opacity-50 text-white p-2.5 rounded-btn transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Bottom Disclaimer */}
          <div className="bg-[#fff7e6] border-t border-[#e6cf9c] px-3 py-1.5 text-[11px] text-[#5b4710] flex items-center gap-1.5 shrink-0">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#8a5a00]" />
            <span className="truncate">Advisory only. In life-threatening emergencies, call direct helplines.</span>
          </div>
        </div>
      )}
    </>
  );
}
