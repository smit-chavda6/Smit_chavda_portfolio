// Long-form case studies for /work/[id]. Claims come from the résumé (Tessaroute —
// formerly InferMesh — ContextOS) or from the project copy in data.ts.

export type DiagramKind = "gateway" | "extension" | "movies" | "commerce" | "khata";

export type CaseStudy = {
  id: string;
  tagline: string;
  problem: string;
  built: { title: string; body: string }[];
  stack: string[];
  diagram: DiagramKind;
};

export const caseStudies: CaseStudy[] = [
  {
    id: "tessaroute",
    tagline: "One OpenAI-compatible API in front of four LLM providers — with caching, rate limiting and a full observability dashboard.",
    problem:
      "Apps that call several LLM providers end up with duplicated client code, no shared retry or fallback logic, repeated spend on identical prompts and no single place to see latency, cost or provider health.",
    built: [
      {
        title: "Multi-provider gateway",
        body: "Unified OpenAI, Anthropic, Gemini and Azure AI Foundry behind one OpenAI-compatible API, with per-provider retry/backoff, cross-provider fallback and circuit breaking to shed load from failing upstreams.",
      },
      {
        title: "Two-tier response caching",
        body: "Exact-match caching plus semantic caching via pgvector cosine similarity, with Redis sliding-window rate limiting — cutting duplicate provider spend and returning cached hits in single-digit milliseconds.",
      },
      {
        title: "Observability dashboard",
        body: "A 15-page React 19 / TypeScript dashboard (Vite, Tailwind, TanStack Query, Recharts) driven entirely by SQL aggregation over gateway telemetry: latency percentiles, cost analytics, provider health and cache / rate-limit metrics.",
      },
      {
        title: "Quality gates",
        body: "248+ automated tests (pytest, Vitest, Playwright E2E), strict mypy / ruff gates, 4-job GitHub Actions CI and multi-stage Docker packaging — with WCAG 2 AA compliance and zero axe-core violations.",
      },
    ],
    stack: ["Python 3.13", "FastAPI", "async SQLAlchemy", "PostgreSQL", "pgvector", "Redis", "React 19", "TypeScript", "Docker", "GitHub Actions"],
    diagram: "gateway",
  },
  {
    id: "contextos",
    tagline: "A browser extension that carries your context between ChatGPT, Claude, Gemini and DeepSeek — searched entirely in the browser.",
    problem:
      "Switching between AI chat platforms means re-explaining the same project, preferences and history every time — prompt fatigue and repetitive setup for developers.",
    built: [
      {
        title: "Context persistence across platforms",
        body: "Bridges session state across ChatGPT, Claude, Gemini and DeepSeek so you can pick up in one tool where you left off in another.",
      },
      {
        title: "In-browser vector search",
        body: "A client-side retrieval system that computes cosine similarity entirely in the browser to surface relevant historical context — no external database.",
      },
      {
        title: "Private credentials engine",
        body: "Supports 8+ LLM APIs (including OpenAI, Anthropic and local Ollama models) with strictly client-side storage for user privacy.",
      },
    ],
    stack: ["React", "Vite", "Tailwind CSS", "Framer Motion", "Chrome Extension APIs (MV3)", "JavaScript", "Vector Search"],
    diagram: "extension",
  },
  {
    id: "cinesphere",
    tagline: "A movie discovery site laid out like an old sea map, with a recommendation engine written from scratch.",
    problem:
      "Most movie sites are endless grids of posters. Finding something that actually matches your taste — from silent-era classics to upcoming releases — takes too much scrolling.",
    built: [
      {
        title: "A map, not a grid",
        body: "The site is laid out like an old sea map: each feature is an island you fly between, turning browsing into exploration.",
      },
      {
        title: "Home-made recommendation engine",
        body: "Recommends films from your own taste using an engine written from scratch, exposed through 13 recommendation tools.",
      },
      {
        title: "Built to last",
        body: "Around 13k lines of TypeScript with 38 unit tests, covering everything from silent-era classics to upcoming releases via the TMDB API.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "TMDB API"],
    diagram: "movies",
  },
  {
    id: "homedecor",
    tagline: "An online furniture store where you can see pieces in 3D, place them in your own room with AR, and get advice from an AI.",
    problem:
      "Buying furniture online is guesswork: a photo can't tell you how a sofa will look — or fit — in your own room.",
    built: [
      {
        title: "3D and AR product views",
        body: "Every product can be viewed in 3D and placed in your own room with AR before you buy.",
      },
      {
        title: "Gemini room advisor",
        body: "An AI shopping assistant that helps you shop and can suggest pieces from a photo of your room.",
      },
      {
        title: "Full storefront",
        body: "Login, a cart, online payments through Razorpay and an admin dashboard for running the store.",
      },
    ],
    stack: ["Next.js", "TypeScript", "MongoDB", "Three.js", "Gemini API", "Razorpay"],
    diagram: "commerce",
  },
  {
    id: "umamaheshwar",
    tagline: "An Android app that replaces the paper khata for a stitching job-work shop — in production, offline-first, in Gujarati and English.",
    problem:
      "A stitching job-work shop ran on a paper khata: bills written by hand, balances worked out manually, and no way for the owner and staff to share one record across phones.",
    built: [
      {
        title: "One-tap billing",
        body: "Bills are made in one tap and sent as PDFs straight to the customer's WhatsApp; balances update on their own.",
      },
      {
        title: "Shared, offline-first khata",
        body: "The owner and staff share one khata across phones, and it keeps working offline — changes sync when the phone is back online.",
      },
      {
        title: "Made for the shop",
        body: "Works in Gujarati and English, and is in production at version 2.0.1.",
      },
    ],
    stack: ["React Native", "Expo", "TypeScript", "SQLite", "Firebase"],
    diagram: "khata",
  },
];
