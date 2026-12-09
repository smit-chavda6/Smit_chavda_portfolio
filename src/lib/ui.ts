"use client";

import { useEffect } from "react";
import { profile, scenes } from "./data";

// One window event lets any button (navbar, command menu, scenes) open a shared panel
export type Panel = "resume" | "chat" | "command" | "contact";
const EVENT = "portfolio:open";

export function openPanel(panel: Panel) {
  window.dispatchEvent(new CustomEvent<Panel>(EVENT, { detail: panel }));
}

export function usePanel(panel: Panel, onOpen: () => void) {
  useEffect(() => {
    const handler = (e: Event) => {
      if ((e as CustomEvent<Panel>).detail === panel) onOpen();
    };
    window.addEventListener(EVENT, handler);
    return () => window.removeEventListener(EVENT, handler);
  }, [panel, onOpen]);
}

// Phones get the PDF in a new tab; mobile browsers rarely render PDFs inside a frame
export function openResume() {
  if (window.matchMedia("(max-width: 767px)").matches) window.open(profile.resume, "_blank", "noopener");
  else openPanel("resume");
}

export function scrollToScene(index: number) {
  const scene = scenes[Math.max(0, Math.min(scenes.length - 1, index))];
  document.getElementById(scene.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Ignore global shortcuts while the visitor is typing or a modal is open
export function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}
