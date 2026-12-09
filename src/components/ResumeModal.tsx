"use client";

import { useCallback, useRef, useState } from "react";
import { profile } from "@/lib/data";
import { usePanel } from "@/lib/ui";

// Quick-view of the CV PDF with download / open actions
export default function ResumeModal() {
  const ref = useRef<HTMLDialogElement>(null);
  // The PDF only loads the first time the modal opens
  const [loaded, setLoaded] = useState(false);
  const open = useCallback(() => {
    setLoaded(true);
    ref.current?.showModal();
  }, []);
  usePanel("resume", open);

  return (
    <dialog
      ref={ref}
      aria-labelledby="resume-title"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="modal m-auto h-[min(90vh,1000px)] w-[min(94vw,900px)] max-w-none overflow-hidden border border-paper/15 bg-glass p-0 text-paper"
    >
      <div className="flex h-full flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-paper/10 px-4 py-3">
          <h2 id="resume-title" className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            Résumé · {profile.name}
          </h2>
          <div className="flex items-center gap-2">
            <a
              href={profile.resume}
              download="Smit_Chavda_Resume.pdf"
              className="rounded-full bg-paper px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-accent"
            >
              Download PDF
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-paper/25 px-4 py-2 text-[13px] transition-colors hover:border-paper/60"
            >
              Open ↗
            </a>
            <button
              onClick={() => ref.current?.close()}
              aria-label="Close résumé"
              className="grid h-9 w-9 place-items-center rounded-full border border-paper/25 text-lg leading-none hover:border-paper/60"
            >
              ×
            </button>
          </div>
        </header>
        {loaded && (
          <iframe src={`${profile.resume}#view=FitH`} title={`${profile.name} résumé`} className="h-full w-full flex-1 bg-white" />
        )}
      </div>
    </dialog>
  );
}
