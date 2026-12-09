"use client";

import { useState } from "react";
import { profile } from "@/lib/data";

type Status = { kind: "idle" | "sending" | "sent" | "error"; text?: string };

const field =
  "w-full border border-paper/20 bg-ink/85 px-4 py-3 text-[16px] md:text-[15px] text-paper outline-none transition-colors placeholder:text-muted focus:border-[var(--c)]";

// Posts to /api/contact; falls back to plain email when the form service isn't configured
export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (form: HTMLFormElement) => {
    setStatus({ kind: "sending" });
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Couldn't send right now.");
      form.reset();
      setStatus({ kind: "sent", text: "Thanks — your message is on its way. I'll reply soon." });
    } catch (e) {
      setStatus({ kind: "error", text: (e as Error).message });
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
      className="w-full max-w-2xl space-y-3 text-left"
      aria-describedby="contact-status"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Name
          </label>
          <input id="contact-name" name="name" required maxLength={100} autoComplete="name" className={field} placeholder="Your name" />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            className={field}
            placeholder="you@company.com"
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={4}
          className={`${field} resize-y`}
          placeholder="A role, a project, or just hello…"
        />
      </div>
      {/* Honeypot for bots: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          data-cursor="Send"
          className="group relative overflow-hidden rounded-full bg-paper px-7 py-3.5 text-[14px] font-semibold text-ink transition-opacity disabled:opacity-60"
        >
          <span className="absolute inset-0 translate-y-full rounded-full bg-[var(--c)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
          <span className="relative">{status.kind === "sending" ? "Sending…" : "Send message"}</span>
        </button>
        <p id="contact-status" role="status" aria-live="polite" className="text-[13px] text-muted">
          {status.kind === "sent" && <span className="text-paper">{status.text}</span>}
          {status.kind === "error" && (
            <>
              {status.text}{" "}
              <a href={`mailto:${profile.email}`} className="underline">
                Email instead
              </a>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
