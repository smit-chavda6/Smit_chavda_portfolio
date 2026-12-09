"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { profile, projects, scenes } from "@/lib/data";
import { isTypingTarget, openPanel, openResume, scrollToScene, usePanel } from "@/lib/ui";

type Command = { id: string; group: string; label: string; hint?: string; run: () => void };

// Ctrl/⌘+K command menu, plus J / K to step between scenes
export default function CommandMenu({ active, onToggleTheme }: { active: number; onToggleTheme: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [copied, setCopied] = useState(false);

  const open = useCallback(() => {
    setQuery("");
    setCursor(0);
    ref.current?.showModal();
  }, []);
  const close = () => ref.current?.close();
  usePanel("command", open);

  const commands = useMemo<Command[]>(
    () => [
      ...scenes.map((s, i) => ({
        id: `go-${s.id}`,
        group: "Go to",
        label: s.label.replace("Project / ", ""),
        hint: String(i + 1).padStart(2, "0"),
        run: () => scrollToScene(i),
      })),
      ...projects.map((p) => ({
        id: `case-${p.id}`,
        group: "Case studies",
        label: `${p.title} case study`,
        run: () => router.push(`/work/${p.id}`),
      })),
      { id: "ask", group: "Actions", label: "Ask my AI about Smit", run: () => openPanel("chat") },
      { id: "resume", group: "Actions", label: "Preview résumé", run: openResume },
      {
        id: "message",
        group: "Actions",
        label: "Send a message",
        run: () => openPanel("contact"),
      },
      {
        id: "copy",
        group: "Actions",
        label: copied ? "Email copied ✓" : "Copy email address",
        hint: profile.email,
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => {});
          setTimeout(() => setCopied(false), 2000);
        },
      },
      { id: "theme", group: "Actions", label: "Toggle light / dark mode", run: onToggleTheme },
      { id: "github", group: "Links", label: "GitHub", hint: "github.com/smit-chavda6", run: () => window.open(profile.github, "_blank", "noopener") },
      { id: "linkedin", group: "Links", label: "LinkedIn", hint: "in/smit-chavda6", run: () => window.open(profile.linkedin, "_blank", "noopener") },
    ],
    [router, onToggleTheme, copied]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => `${c.group} ${c.label} ${c.hint ?? ""}`.toLowerCase().includes(q)) : commands;
  }, [commands, query]);

  // Global shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (ref.current?.open) close();
        else open();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target) || document.querySelector("dialog[open]")) return;
      if (e.key === "j" || e.key === "J") scrollToScene(active + 1);
      if (e.key === "k" || e.key === "K") scrollToScene(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, open]);

  const runAt = (i: number) => {
    const cmd = results[i];
    if (!cmd) return;
    if (cmd.id !== "copy") close();
    cmd.run();
  };

  let lastGroup = "";

  return (
    <dialog
      ref={ref}
      aria-label="Command menu"
      onClick={(e) => e.target === ref.current && close()}
      className="modal mx-auto mb-auto mt-[12vh] w-[min(94vw,560px)] max-w-none overflow-hidden border border-paper/15 bg-glass p-0 text-paper"
    >
      <div className="flex items-center gap-3 border-b border-paper/10 px-4">
        <span aria-hidden className="font-mono text-xs text-muted">⌘K</span>
        <input
          ref={inputRef}
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setCursor((c) => Math.min(results.length - 1, c + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setCursor((c) => Math.max(0, c - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              runAt(cursor);
            }
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={results[cursor] ? `cmd-${results[cursor].id}` : undefined}
          placeholder="Search sections, projects, actions…"
          className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted md:text-[15px]"
        />
        <kbd className="rounded border border-paper/20 px-1.5 py-0.5 font-mono text-[10px] text-muted">Esc</kbd>
      </div>

      <ul id="command-list" role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
        {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No results for “{query}”</li>}
        {results.map((c, i) => {
          const header = c.group !== lastGroup ? c.group : null;
          lastGroup = c.group;
          return (
            <li key={c.id} role="presentation">
              {header && (
                <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted first:pt-1">{header}</p>
              )}
              <div
                id={`cmd-${c.id}`}
                role="option"
                aria-selected={i === cursor}
                onMouseMove={() => setCursor(i)}
                onClick={() => runAt(i)}
                className={`flex cursor-pointer items-center justify-between gap-4 px-3 py-2.5 text-[14px] ${
                  i === cursor ? "bg-paper/[0.08] text-paper" : "text-paper/80"
                }`}
              >
                <span>{c.label}</span>
                {c.hint && <span className="truncate font-mono text-[11px] text-muted">{c.hint}</span>}
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="flex flex-wrap gap-x-5 gap-y-1 border-t border-paper/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        <span>↑↓ select</span>
        <span>↵ run</span>
        <span>J / K next · previous scene</span>
      </footer>
    </dialog>
  );
}
