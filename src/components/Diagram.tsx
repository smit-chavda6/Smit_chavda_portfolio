"use client";

import { useState } from "react";
import type { DiagramKind } from "@/lib/caseStudies";

// Data-driven architecture sketches for the case studies. Colours come from CSS
// variables, so every diagram follows the theme and the project's scene colour (--c).

type Node = { id: string; x: number; y: number; w: number; label: string; sub?: string; core?: boolean };
type Edge = [from: string, to: string, label?: string];
type Spec = { title: string; height: number; nodes: Node[]; edges: Edge[] };

const H = 46;

const specs: Record<DiagramKind, Spec> = {
  gateway: {
    height: 352,
    title: "Tessaroute request path: client to gateway, through cache and rate limiting, out to four providers, with telemetry feeding the dashboard",
    nodes: [
      { id: "client", x: 20, y: 132, w: 110, label: "Your app", sub: "OpenAI-compatible" },
      { id: "gw", x: 190, y: 120, w: 170, label: "Tessaroute", sub: "retry · fallback · breaker", core: true },
      { id: "cache", x: 190, y: 22, w: 170, label: "Semantic cache", sub: "exact + pgvector" },
      { id: "rate", x: 190, y: 228, w: 170, label: "Rate limiter", sub: "Redis sliding window" },
      { id: "openai", x: 440, y: 18, w: 130, label: "OpenAI" },
      { id: "anthropic", x: 440, y: 84, w: 130, label: "Anthropic" },
      { id: "gemini", x: 440, y: 150, w: 130, label: "Gemini" },
      { id: "azure", x: 440, y: 216, w: 130, label: "Azure AI Foundry" },
      { id: "pg", x: 440, y: 296, w: 130, label: "PostgreSQL", sub: "telemetry" },
      { id: "dash", x: 598, y: 296, w: 128, label: "Dashboard", sub: "React 19 · 15 pages" },
    ],
    edges: [["client", "gw"], ["gw", "cache"], ["gw", "rate"], ["gw", "openai"], ["gw", "anthropic"], ["gw", "gemini"], ["gw", "azure"], ["rate", "pg", "metrics"], ["pg", "dash", "SQL"]],
  },
  extension: {
    height: 290,
    title: "ContextOS: four chat platforms share one in-browser context store with vector search and client-side credentials",
    nodes: [
      { id: "gpt", x: 20, y: 20, w: 120, label: "ChatGPT" },
      { id: "claude", x: 20, y: 86, w: 120, label: "Claude" },
      { id: "gemini", x: 20, y: 152, w: 120, label: "Gemini" },
      { id: "ds", x: 20, y: 218, w: 120, label: "DeepSeek" },
      { id: "ext", x: 230, y: 118, w: 170, label: "ContextOS", sub: "Chrome MV3 extension", core: true },
      { id: "store", x: 480, y: 50, w: 200, label: "Context store", sub: "in-browser vector search" },
      { id: "keys", x: 480, y: 186, w: 200, label: "Credentials engine", sub: "8+ LLM APIs · client-side" },
    ],
    edges: [["gpt", "ext"], ["claude", "ext"], ["gemini", "ext"], ["ds", "ext"], ["ext", "store", "cosine sim"], ["ext", "keys"]],
  },
  movies: {
    height: 290,
    title: "CineSphere: a Next.js sea-map interface feeds your taste into a home-made recommendation engine that draws on the TMDB catalogue",
    nodes: [
      { id: "you", x: 20, y: 122, w: 110, label: "You" },
      { id: "map", x: 180, y: 122, w: 160, label: "Sea-map UI", sub: "features as islands" },
      { id: "engine", x: 400, y: 122, w: 170, label: "Recommendation engine", sub: "13 tools · written from scratch", core: true },
      { id: "taste", x: 400, y: 20, w: 170, label: "Your taste", sub: "ratings & picks" },
      { id: "tmdb", x: 620, y: 122, w: 90, label: "TMDB API" },
      { id: "tests", x: 400, y: 226, w: 170, label: "38 unit tests" },
    ],
    edges: [["you", "map"], ["map", "engine"], ["taste", "engine"], ["engine", "tmdb", "films"], ["tests", "engine"]],
  },
  commerce: {
    height: 290,
    title: "Home Decor: a Next.js storefront with 3D and AR product views, a Gemini room advisor, Razorpay checkout and MongoDB",
    nodes: [
      { id: "shop", x: 20, y: 122, w: 110, label: "Shoppers" },
      { id: "front", x: 180, y: 122, w: 160, label: "Next.js store", sub: "login · cart · admin", core: true },
      { id: "ar", x: 180, y: 18, w: 160, label: "3D & AR viewer", sub: "Three.js · your room" },
      { id: "advisor", x: 180, y: 226, w: 160, label: "Room advisor", sub: "photo → suggestions" },
      { id: "db", x: 420, y: 70, w: 130, label: "MongoDB" },
      { id: "pay", x: 420, y: 174, w: 130, label: "Razorpay", sub: "payments" },
      { id: "gemini", x: 600, y: 226, w: 110, label: "Gemini API" },
    ],
    edges: [["shop", "front"], ["front", "ar"], ["front", "advisor"], ["front", "db"], ["front", "pay"], ["advisor", "gemini"]],
  },
  khata: {
    height: 290,
    title: "Uma Maheshwar: owner and staff phones each keep an offline SQLite khata that syncs through Firebase; bills go out as PDFs on WhatsApp",
    nodes: [
      { id: "owner", x: 20, y: 50, w: 120, label: "Owner's phone" },
      { id: "staff", x: 20, y: 196, w: 120, label: "Staff phone" },
      { id: "app", x: 200, y: 122, w: 160, label: "Khata app", sub: "React Native · Expo", core: true },
      { id: "sqlite", x: 420, y: 30, w: 130, label: "SQLite", sub: "works offline" },
      { id: "fb", x: 420, y: 122, w: 130, label: "Firebase", sub: "shared sync" },
      { id: "pdf", x: 420, y: 214, w: 130, label: "PDF bill" },
      { id: "wa", x: 600, y: 214, w: 110, label: "WhatsApp", sub: "to customer" },
    ],
    edges: [["owner", "app"], ["staff", "app"], ["app", "sqlite"], ["app", "fb", "sync"], ["app", "pdf", "one tap"], ["pdf", "wa"]],
  },
};

function anchor(a: Node, b: Node) {
  const ax = a.x + a.w / 2, ay = a.y + H / 2, bx = b.x + b.w / 2, by = b.y + H / 2;
  // leave from the side facing the other node
  if (Math.abs(bx - ax) > Math.abs(by - ay) * 1.4) {
    return { x1: bx > ax ? a.x + a.w : a.x, y1: ay, x2: bx > ax ? b.x : b.x + b.w, y2: by };
  }
  return { x1: ax, y1: by > ay ? a.y + H : a.y, x2: bx, y2: by > ay ? b.y : b.y + H };
}

export default function Diagram({ kind }: { kind: DiagramKind }) {
  const spec = specs[kind];
  const byId = Object.fromEntries(spec.nodes.map((n) => [n.id, n]));
  // Hovering a block highlights it, its neighbours and the edges between them
  const [hover, setHover] = useState<string | null>(null);
  const linked = new Set(hover ? spec.edges.filter(([a, b]) => a === hover || b === hover).flatMap(([a, b]) => [a, b]) : []);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 730 ${spec.height}`} role="img" aria-label={spec.title} className="min-w-[640px] w-full">
        <defs>
          <marker id={`arrow-${kind}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" fill="var(--muted)" />
          </marker>
        </defs>
        <g fontFamily="var(--font-jetbrains), monospace" fontSize="11">
          {spec.edges.map(([from, to, label]) => {
            const { x1, y1, x2, y2 } = anchor(byId[from], byId[to]);
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
            const d = Math.abs(x2 - x1) > Math.abs(y2 - y1) ? `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}` : `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
            return (
              <g key={`${from}-${to}`} className={`dia-edge ${hover && (from === hover || to === hover) ? "is-on" : hover ? "is-dim" : ""}`}>
                <path d={d} fill="none" stroke="var(--muted)" strokeOpacity="0.7" markerEnd={`url(#arrow-${kind})`} />
                <path d={d} fill="none" className="dia-flow" />
                {label && (
                  <text x={mx} y={my - 6} textAnchor="middle" fill="var(--muted)" fontSize="10">
                    {label}
                  </text>
                )}
              </g>
            );
          })}
          {spec.nodes.map((n) => (
            <g
              key={n.id}
              className={`dia-node ${hover === n.id ? "is-on" : hover && !linked.has(n.id) ? "is-dim" : ""}`}
              onPointerEnter={() => setHover(n.id)}
              onPointerLeave={() => setHover(null)}
              data-cursor={n.label}
            >
              <rect
                x={n.x}
                y={n.y}
                width={n.w}
                height={H}
                rx="4"
                fill={n.core ? "var(--c)" : "var(--ink)"}
                stroke={n.core ? "var(--c)" : "color-mix(in srgb, var(--paper) 25%, transparent)"}
              />
              <text x={n.x + n.w / 2} y={n.sub ? n.y + 19 : n.y + 27} textAnchor="middle" fill={n.core ? "var(--ink)" : "var(--paper)"} fontWeight="600" fontSize="12">
                {n.label}
              </text>
              {n.sub && (
                <text x={n.x + n.w / 2} y={n.y + 34} textAnchor="middle" fill={n.core ? "var(--ink)" : "var(--muted)"} fontSize="9.5">
                  {n.sub}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
