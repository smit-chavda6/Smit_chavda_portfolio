"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Cursor from "./Cursor";
import { Logo, Orb, ThemeToggle } from "./Navbar";
import { useTheme } from "./useTheme";
import { projects, sceneColor, scenes } from "@/lib/data";

const pad = (n: number) => String(n).padStart(2, "0");

// Case-study chrome, matching the home page: HUD cursor plus a navbar with the same
// logo pill, centre "island" (case number, title, scroll ring) and round controls.
export default function CaseChrome({ sceneId }: { sceneId: string }) {
  const { theme, toggle } = useTheme();
  const scene = scenes.find((s) => s.id === sceneId) ?? scenes[0];
  const color = sceneColor(scene, theme);

  const index = projects.findIndex((p) => p.id === sceneId);
  const project = projects[index];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.round((window.scrollY / max) * 200) / 200 : 0);
      setScrolled(window.scrollY > 40);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const pill = "rounded-full border border-paper/12 bg-glass/75 shadow-[0_10px_40px_-12px_var(--shadow)] backdrop-blur-xl";

  return (
    <>
      <Cursor color={color} />

      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-4 pt-4 md:px-8 md:pt-6">
        <div
          aria-hidden
          className={`nav-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 transition-opacity duration-500 md:h-32 ${scrolled ? "opacity-100" : "opacity-0"}`}
        />

        {/* Left: logo pill — back to this project on the home page */}
        <Link href={`/#${project.id}`} data-cursor="Back" aria-label="Back to portfolio" className={`case-logo group flex items-center gap-2 py-1.5 pl-1.5 pr-4 ${pill}`}>
          <Logo color={color} />
          <span className="hidden items-center gap-1.5 border-l border-paper/15 pl-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted transition-colors group-hover:text-paper sm:flex">
            <span className="transition-transform duration-300 group-hover:-translate-x-1">←</span> Portfolio
          </span>
        </Link>

        {/* Centre: island with the case number and reading progress */}
        <div className="pointer-events-none absolute inset-x-0 top-4 hidden justify-center md:top-6 lg:flex">
          <div className={`pointer-events-auto flex items-center gap-3 py-2.5 pl-4 pr-3 ${pill} shadow-[0_10px_40px_-12px_var(--shadow),inset_0_1px_0_var(--sheen)]`}>
            <Orb color={color} />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Case <span style={{ color }}>{pad(index + 1)}</span> / {pad(projects.length)}
            </span>
            <span className="whitespace-nowrap text-[13px] font-medium text-paper">{project.title}</span>
            <svg viewBox="0 0 20 20" className="ml-1 h-5 w-5 -rotate-90" aria-hidden>
              <circle cx="10" cy="10" r="8" fill="none" stroke="var(--paper)" strokeOpacity={0.15} strokeWidth="2" />
              <circle cx="10" cy="10" r="8" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray={`${progress} 1`} />
            </svg>
          </div>
        </div>

        {/* Right: previous / next case + theme */}
        <div className="flex items-center gap-2">
          <nav aria-label="Case studies" className={`flex items-center p-1 ${pill}`}>
            <Link
              href={`/work/${prev.id}`}
              aria-label={`Previous case study: ${prev.title}`}
              data-cursor="Prev"
              className="grid h-9 w-9 place-items-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
            >
              ←
            </Link>
            <span className="px-1 font-mono text-[10px] text-muted lg:hidden">
              {pad(index + 1)}/{pad(projects.length)}
            </span>
            <Link
              href={`/work/${next.id}`}
              aria-label={`Next case study: ${next.title}`}
              data-cursor="Next"
              className="grid h-9 w-9 place-items-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
            >
              →
            </Link>
          </nav>
          <ThemeToggle theme={theme} onToggle={toggle} />
        </div>
      </header>
    </>
  );
}
