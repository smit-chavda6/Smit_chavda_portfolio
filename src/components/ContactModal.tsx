"use client";

import { useCallback, useRef, useState } from "react";
import ContactForm from "./ContactForm";
import PredictiveArc from "./originkit/PredictiveArc";
import { usePanel } from "@/lib/ui";

// "Send a message" popup: the contact form over an interactive Originkit Predictive Arc
export default function ContactModal({ color }: { color: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  // The canvas only exists while the popup is open, so it costs nothing otherwise
  const [open, setOpen] = useState(false);

  const show = useCallback(() => {
    setOpen(true);
    ref.current?.showModal();
    setTimeout(() => document.getElementById("contact-name")?.focus(), 50);
  }, []);
  usePanel("contact", show);

  return (
    <dialog
      ref={ref}
      aria-labelledby="contact-modal-title"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      style={{ ["--c" as string]: color }}
      className="modal m-auto max-h-[calc(100svh-24px)] w-[min(94vw,760px)] max-w-none overflow-y-auto overflow-x-hidden border border-paper/15 bg-ink p-0 text-paper"
    >
      <div className="relative">
        {open && <PredictiveArc className="absolute inset-0" peak={0.86} archHeight={0.5} thickness={1.1} density={64} />}
        {/* Soft veil so the form stays readable over the dots */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_38%,var(--ink)_35%,transparent_100%)] opacity-90" />

        <div className="relative px-5 pb-20 pt-6 sm:px-6 sm:pb-24 sm:pt-8 md:px-10 md:pb-32 md:pt-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--c)]">Direct line</p>
              <h2 id="contact-modal-title" className="display mt-3 text-[clamp(1.8rem,6vw,3rem)]">
                <span className="thin">Send a</span> message<span className="text-[var(--c)]">.</span>
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-paper/70">
                A role, a project or just a hello — it lands straight in my inbox.
              </p>
            </div>
            <button
              onClick={() => ref.current?.close()}
              aria-label="Close"
              data-cursor="Close"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-paper/25 bg-ink/60 text-xl leading-none transition-colors hover:border-paper/60"
            >
              ×
            </button>
          </div>
          <div className="mt-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </dialog>
  );
}
