"use client";

import React from "react";

// Card whose glow follows the pointer (see .spot-card in globals.css)
export default function SpotlightCard({
  as: Tag = "div",
  className = "",
  children,
}: {
  as?: "div" | "li";
  className?: string;
  children: React.ReactNode;
}) {
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Tag onPointerMove={onMove} className={`spot-card group ${className}`}>
      {children}
    </Tag>
  );
}
