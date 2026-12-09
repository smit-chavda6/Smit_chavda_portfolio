"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SUGGESTED_QUESTIONS } from "@/lib/knowledge";
import { profile } from "@/lib/data";
import { usePanel } from "@/lib/ui";

type Turn = { role: "user" | "assistant"; content: string };

const pad = (n: number) => String(n).padStart(2, "0");

// The navbar's 3×3 neuron matrix, reused as the assistant's mark; `busy` speeds the pulse up
function Matrix({ busy = false, cell = 4 }: { busy?: boolean; cell?: number }) {
  return (
    <span className="ai-matrix grid grid-cols-3" style={{ gap: cell * 0.6 }} data-busy={busy || undefined} aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="matrix-cell"
          style={{ width: cell, height: cell, animationDelay: `${(Math.floor(i / 3) + (i % 3)) * (busy ? 0.08 : 0.18)}s` }}
        />
      ))}
    </span>
  );
}

// HUD corner brackets in the scene colour, like the navbar frame and skill tiles
function Brackets() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-[var(--ai)]" />
      <span className="absolute -right-px -top-px h-3 w-3 border-r border-t border-[var(--ai)]" />
      <span className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[var(--ai)]" />
      <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[var(--ai)]" />
    </span>
  );
}

// Inline formatting: strip stray markdown emphasis and turn emails / URLs into links
function Inline({ text }: { text: string }) {
  const clean = text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/(^|\s)\*(\S.*?)\*(?=\s|$)/g, "$1$2");
  const parts = clean.split(/([\w.+-]+@[\w-]+\.[\w.]+|(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)*\.(?:app|com|shop|dev|io|ai)(?:\/[\w\-./]*)?)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const href = part.includes("@") ? `mailto:${part}` : part.startsWith("http") ? part : `https://${part}`;
        return (
          <a key={i} href={href} target={part.includes("@") ? undefined : "_blank"} rel="noreferrer" className="text-[var(--ai)] underline decoration-[var(--ai)]/40 underline-offset-2 hover:decoration-[var(--ai)]">
            {part.replace(/^https?:\/\//, "")}
          </a>
        );
      })}
    </>
  );
}

// Answers render as: lead paragraph, then list items as numbered rows ("Name: detail" → name
// highlighted), then any closing line — structured like the rest of the site's lists
function Answer({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (!list.length) return;
    blocks.push(
      <ol key={`l${blocks.length}`} className="border-t border-paper/10">
        {list.map((item, i) => {
          const m = item.match(/^([^:]{2,40}):\s+(.+)$/);
          return (
            <li key={i} className="grid grid-cols-[22px_1fr] gap-2 border-b border-paper/10 py-2.5">
              <span className="pt-[3px] font-mono text-[10px] text-[var(--ai)]">{pad(i + 1)}</span>
              <span>
                {m ? (
                  <>
                    <span className="font-semibold text-paper">{m[1]}</span>
                    <span className="block text-[13px] leading-relaxed text-paper/70">
                      <Inline text={m[2]} />
                    </span>
                  </>
                ) : (
                  <Inline text={item} />
                )}
              </span>
            </li>
          );
        })}
      </ol>
    );
    list = [];
  };
  text.split("\n").forEach((line, i) => {
    const t = line.trim().replace(/^#+\s*/, "");
    const bullet = t.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bullet) list.push(bullet[1]);
    else {
      flush();
      if (t) {
        blocks.push(
          <p key={`p${i}`}>
            <Inline text={t} />
          </p>
        );
      }
    }
  });
  flush();
  return <div className="space-y-3">{blocks}</div>;
}

export default function AskAI({ color }: { color: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const show = useCallback(() => setOpen(true), []);
  usePanel("chat", show);

  // Lock page scrolling while the console is open (see .scroll-locked in globals.css)
  useEffect(() => {
    document.documentElement.classList.toggle("scroll-locked", open);
    return () => document.documentElement.classList.remove("scroll-locked");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 150);
    // Escape closes the panel wherever focus is (unless a modal dialog is handling it)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [turns, reduce]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    setError("");
    setInput("");
    const history: Turn[] = [...turns, { role: "user", content: q }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setTurns([...history, { role: "assistant", content: answer }]);
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setTurns(history.slice(0, -1));
      setInput(q);
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setTurns([]);
    setError("");
    setBusy(false);
    inputRef.current?.focus();
  };

  const copy = (i: number, text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(i);
        setTimeout(() => setCopied(null), 1500);
      },
      () => {}
    );
  };

  const questionCount = turns.filter((t) => t.role === "user").length;

  return (
    <div style={{ ["--ai" as string]: color, ["--mark" as string]: color }}>
      {/* Launcher: a HUD chip with the matrix mark */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-controls="ask-ai-panel"
            data-cursor="Ask"
            aria-label="Ask my AI about Smit"
            className="group fixed bottom-5 right-5 z-40 flex items-center border border-paper/20 bg-glass/90 p-2 backdrop-blur-xl transition-colors hover:border-[var(--ai)] focus-visible:border-[var(--ai)] md:bottom-6 md:right-8"
          >
            <Brackets />
            <span className="grid h-8 w-8 place-items-center bg-ink/60">
              <Matrix cell={4} />
            </span>
            {/* Collapsed to the mark; the label slides out on hover / keyboard focus */}
            <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr]">
              <span className="overflow-hidden whitespace-nowrap">
                <span className="block pl-3 pr-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-paper">
                  Ask my AI<span className="ai-caret-sm" />
                </span>
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Backdrop: blurs the page behind the console; click to close */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="ai-backdrop fixed inset-0 z-[45]"
          />
        )}
      </AnimatePresence>

      {/* Panel: a HUD console */}
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            id="ask-ai-panel"
            role="dialog"
            aria-label="Ask my AI about Smit"
            initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(100% 0 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-x-2 bottom-2 z-50 flex h-[min(78svh,500px)] flex-col border border-paper/15 bg-glass/95 shadow-[0_40px_120px_-30px_var(--shadow)] backdrop-blur-2xl md:inset-x-auto md:bottom-6 md:right-8 md:h-[min(78svh,480px)] md:w-[400px]"
          >
            <Brackets />

            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-paper/10 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center border border-paper/15 bg-ink/60">
                  <Matrix busy={busy} cell={5} />
                </span>
                <div className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em]">
                  <p className="text-paper">
                    <span className="text-[var(--ai)]">[AI]</span> Smit.Chavda
                  </p>
                  <p className="text-muted">{busy ? "Composing answer…" : "Query console"}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em]">
                {turns.length > 0 && (
                  <button
                    onClick={reset}
                    data-cursor="Reset"
                    className="border border-paper/15 px-2.5 py-1.5 text-muted transition-colors hover:border-[var(--ai)] hover:text-paper"
                  >
                    New
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  data-cursor="Close"
                  className="border border-paper/15 px-2.5 py-1.5 text-muted transition-colors hover:border-[var(--ai)] hover:text-paper"
                >
                  Esc
                </button>
              </div>
            </header>

            {/* Transcript */}
            <div ref={logRef} aria-live="polite" className="ai-scroll flex-1 overflow-y-auto px-4 py-4 text-[14px] leading-relaxed">
              {turns.length === 0 ? (
                <div className="flex h-full flex-col justify-between">
                  <h2 className="display pt-1 text-[1.6rem]">
                    <span className="thin">Ask about</span> Smit<span className="text-[var(--ai)]">.</span>
                  </h2>
                  <ol className="mt-5 border-t border-paper/10">
                    {SUGGESTED_QUESTIONS.map((q, i) => (
                      <li key={q} className="border-b border-paper/10">
                        <button
                          onClick={() => ask(q)}
                          className="group relative flex w-full items-center gap-4 overflow-hidden py-3 pr-2 text-left text-[13px] transition-colors hover:text-ink"
                        >
                          <span className="absolute inset-0 origin-left scale-x-0 bg-[var(--ai)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
                          <span className="relative pl-2 font-mono text-[10px] text-[var(--ai)] transition-colors group-hover:text-ink">
                            {pad(i + 1)}
                          </span>
                          <span className="relative flex-1">{q}</span>
                          <span aria-hidden className="relative font-mono text-[12px] transition-transform duration-300 group-hover:translate-x-1">
                            →
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <ol className="space-y-6">
                  {turns.map((t, i) => {
                    const streaming = busy && i === turns.length - 1;
                    const q = turns.slice(0, i + 1).filter((x) => x.role === "user").length;
                    return t.role === "user" ? (
                      <li key={i}>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                          <span className="text-[var(--ai)]">Q.{pad(q)}</span> · You
                        </p>
                        <p className="mt-1.5 whitespace-pre-wrap font-display text-[15px] font-semibold leading-snug">{t.content}</p>
                      </li>
                    ) : (
                      <li key={i} className="group">
                        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                          <span className="text-[var(--ai)]">A.{pad(q)}</span> · Smit&apos;s AI
                          {streaming && <Matrix busy cell={3} />}
                        </p>
                        <div className="mt-2 border-l-2 border-[var(--ai)] pl-3.5 text-[14px] leading-relaxed text-paper/90">
                          {t.content ? (
                            <>
                              <Answer text={t.content} />
                              {streaming && <span aria-hidden className="ai-caret" />}
                            </>
                          ) : (
                            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                              Processing<span className="ai-caret" />
                            </p>
                          )}
                        </div>
                        {!streaming && t.content && (
                          <button
                            onClick={() => copy(i, t.content)}
                            className="mt-2 pl-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted opacity-0 transition-opacity hover:text-[var(--ai)] focus-visible:opacity-100 group-hover:opacity-100"
                          >
                            {copied === i ? "[ copied ]" : "[ copy ]"}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
              {error && (
                <p role="alert" className="mt-5 border border-paper/15 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-paper/70">
                  <span className="text-[var(--ai)]">[!]</span> {error} Or email{" "}
                  <a href={`mailto:${profile.email}`} className="text-paper underline">
                    {profile.email}
                  </a>
                </p>
              )}
            </div>

            {/* Prompt line */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="border-t border-paper/10 px-4 pb-3 pt-3"
            >
              <div className="flex items-end gap-3">
                <span aria-hidden className="pb-2 font-mono text-[14px] text-[var(--ai)]">&gt;</span>
                <label htmlFor="ask-ai-input" className="sr-only">
                  Your question
                </label>
                <textarea
                  id="ask-ai-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 800))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(input);
                    }
                  }}
                  rows={1}
                  placeholder="Type a question…"
                  className="max-h-28 min-h-9 flex-1 resize-none border-b border-paper/20 bg-transparent py-2 text-[16px] md:text-[14px] outline-none transition-colors placeholder:text-muted focus:border-[var(--ai)]"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send question"
                  data-cursor="Send"
                  className="group relative mb-0.5 overflow-hidden border border-[var(--ai)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors enabled:hover:text-ink disabled:border-paper/15 disabled:text-muted"
                >
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--ai)] transition-transform duration-300 group-enabled:group-hover:scale-y-100" />
                  <span className="relative">Send ↵</span>
                </button>
              </div>
              <p className="mt-2.5 flex justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                <span>{questionCount ? `${pad(questionCount)} queries` : <span className="hidden md:inline">Shift ↵ new line</span>}</span>
                <span>Answers may be imperfect</span>
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
