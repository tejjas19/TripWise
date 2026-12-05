import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askQuickAssistant } from '../services/aiService';

const QUICK_PROMPTS = [
  'Weekend trip ideas',
  'What should I pack for Bali?',
  'Budget tips for Kyoto',
];

export const FloatingAssistant: React.FC = () => {
  const { assistantOpen, setAssistantOpen, setActiveTab } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    {
      role: 'bot',
      text: 'Hi! I can help with destination ideas, local food, packing, weather, and budgets. What are you planning?',
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [assistantOpen, loading, messages, prefersReducedMotion]);

  const sendMessage = async (message: string) => {
    const question = message.trim();
    if (!question || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const reply = await askQuickAssistant(question);
      setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'I could not finish that answer just now. Please try again or open the full trip planner.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 no-print md:bottom-6 md:right-6">
      <AnimatePresence initial={false} mode="wait">
        {assistantOpen ? (
          <motion.section
            key="assistant-panel"
            aria-label="TripWise travel assistant"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
            className="flex max-h-[min(70vh,34rem)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface-elevated)] shadow-2xl sm:w-96"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-slate-950 via-blue-900 to-blue-600 px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15">
                  <Bot className="h-5 w-5 text-sky-200" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">TripWise AI Concierge</div>
                  <div className="flex items-center gap-1.5 text-[10px] text-sky-100/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    Ideas, answers & trip planning
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssistantOpen(false)}
                className="rounded-full p-1.5 transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                aria-label="Close AI assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="flex-1 space-y-3 overflow-y-auto p-3.5"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((message, idx) => (
                <div
                  key={`${message.role}-${idx}`}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      message.role === 'user'
                        ? 'rounded-br-sm bg-blue-600 text-white shadow-sm shadow-blue-900/15'
                        : 'rounded-bl-sm border border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-primary)]'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      type="button"
                      key={prompt}
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-full border border-[var(--border-color)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)] transition-colors hover:border-blue-400 hover:text-blue-600 dark:hover:text-sky-300"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2" role="status" aria-label="Assistant is thinking">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-400 [animation-delay:240ms]" />
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)]">Finding a helpful answer…</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <button
              type="button"
              onClick={() => {
                setAssistantOpen(false);
                setActiveTab('ai-planner');
              }}
              className="mx-3.5 mb-2 flex items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-accent-soft)] py-2 text-[11px] font-bold text-blue-700 transition-all hover:bg-blue-600 hover:text-white dark:text-sky-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Build a full day-by-day itinerary</span>
            </button>

            <form onSubmit={handleSend} className="flex gap-2 border-t border-[var(--border-color)] p-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a place, food, or budget…"
                aria-label="Ask the travel assistant"
                className="min-w-0 flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-xl p-2.5 btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        ) : (
          <motion.button
            key="assistant-toggle"
            type="button"
            onClick={() => setAssistantOpen(true)}
            aria-label="Open Floating AI Travel Assistant"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
            className="group flex items-center gap-2 rounded-full px-4 py-3 btn-primary shadow-2xl"
          >
            <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
            <span className="hidden text-xs font-extrabold sm:inline">Ask TripWise AI</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
