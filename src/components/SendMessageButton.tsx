"use client";

import { openPanel } from "@/lib/ui";

// Opens the "Send a message" popup (ContactModal)
export default function SendMessageButton() {
  return (
    <button
      onClick={() => openPanel("contact")}
      data-cursor="Write"
      className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-[var(--c)] bg-ink/85 py-2 pl-6 pr-2 text-base font-medium backdrop-blur-sm transition-colors hover:text-ink md:text-lg"
    >
      <span className="absolute inset-0 origin-left scale-x-0 bg-[var(--c)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
      <span className="relative">Send a message</span>
      <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[var(--c)] text-ink transition-transform duration-500 group-hover:rotate-45 group-hover:bg-ink group-hover:text-paper">
        ↗
      </span>
    </button>
  );
}
