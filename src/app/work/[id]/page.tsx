import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Diagram from "@/components/Diagram";
import ChromaticWaves from "@/components/originkit/ChromaticWaves";
import CaseChrome from "@/components/CaseChrome";
import Reveal from "@/components/Reveal";
import SpotlightCard from "@/components/SpotlightCard";
import { caseStudies } from "@/lib/caseStudies";
import { profile, projects, scenes } from "@/lib/data";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

function load(id: string) {
  const project = projects.find((p) => p.id === id);
  const study = caseStudies.find((c) => c.id === id);
  const scene = scenes.find((s) => s.id === id);
  return project && study && scene ? { project, study, scene } : null;
}

export async function generateMetadata(props: PageProps<"/work/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const data = load(id);
  if (!data) return {};
  const title = `${data.project.title} — case study · ${profile.name}`;
  return { title, description: data.study.tagline, openGraph: { title, description: data.study.tagline, type: "article" } };
}

export default async function CaseStudyPage(props: PageProps<"/work/[id]">) {
  const { id } = await props.params;
  const data = load(id);
  if (!data) notFound();
  const { project, study, scene } = data;

  const index = projects.findIndex((p) => p.id === id);
  const next = projects[(index + 1) % projects.length];

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      data-scene={scene.id}
      data-active
      style={{ ["--c-dark" as string]: scene.color, ["--c-light" as string]: scene.colorLight }}
      className="case relative min-h-screen"
    >
      <CaseChrome sceneId={scene.id} />

      {/* Interactive Originkit wave field in the project's colour, fixed behind the whole page */}
      <div className="fixed inset-0 z-0">
        <ChromaticWaves className="h-full w-full" spacing={22} intensity={0.75} />
      </div>
      {/* Reading veil: keeps the text column calm while the field stays visible at the edges */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_65%_75%_at_38%_50%,var(--ink)_25%,transparent_85%)] opacity-85"
      />

      <main id="main" className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-24 md:px-8 md:pt-28">
        {/* Hero */}
        <section className="pt-10 md:pt-16">
          <Reveal>
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--c)]">
              <span className="h-px w-8 bg-[var(--c)]" />
              {project.category}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="glitch display mt-5 text-[clamp(1.9rem,10.5vw,6.5rem)] [overflow-wrap:break-word]" data-text={project.title}>
              {project.title}
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/75 md:text-xl">{study.tagline}</p>
          </Reveal>
          <Reveal delay={0.24}>
            <ul className="mt-8 flex flex-wrap gap-2">
              {project.highlights.map((h) => (
                <li
                  key={h}
                  className="chip chip-hover"
                >
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.32}>
            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.map((l, i) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor={l.label === "Live" ? "Visit" : "Code"}
                  className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-full border px-5 py-2.5 text-[13px] font-medium transition-colors hover:text-ink ${
                    i === 0 ? "border-[var(--c)]" : "border-paper/25 hover:border-[var(--c)]"
                  }`}
                >
                  <span className="absolute inset-0 origin-left scale-x-0 bg-[var(--c)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
                  <span className="relative">{l.label === "Live" ? "Visit live site" : "View code on GitHub"}</span>
                  <span className="relative transition-transform duration-500 group-hover:rotate-45">↗</span>
                </a>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Problem */}
        <Section index={1} title="The problem">
          <p className="max-w-2xl text-lg leading-relaxed text-paper/85 md:text-xl">{study.problem}</p>
        </Section>

        {/* What I built */}
        <Section index={2} title="What I built">
          <ol className="grid gap-px border border-paper/15 bg-paper/15 sm:grid-cols-2">
            {study.built.map((b, i) => (
              <SpotlightCard
                key={b.title}
                as="li"
                className="relative bg-ink p-6 transition-colors duration-300 sm:[&:last-child:nth-child(odd)]:col-span-2"
              >
                <span className="corner pointer-events-none absolute inset-2" />
                <p className="flex items-center justify-between font-mono text-[10px] text-[var(--c)]">
                  {pad(i + 1)}
                  <span className="h-px w-0 bg-[var(--c)] transition-all duration-500 group-hover:w-12" />
                </p>
                <h3 className="mt-3 font-display text-base font-semibold uppercase tracking-tight transition-colors group-hover:text-[var(--c)]">
                  {b.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-paper/75">{b.body}</p>
              </SpotlightCard>
            ))}
          </ol>
        </Section>

        {/* Architecture */}
        <Section index={3} title="Architecture">
          <figure className="relative border border-paper/15 p-4 md:p-6">
            <span className="pointer-events-none absolute -left-px -top-px h-3 w-3 border-l border-t border-[var(--c)]" />
            <span className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b border-r border-[var(--c)]" />
            <Diagram kind={study.diagram} />
            <figcaption className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              <span className="md:hidden">Swipe sideways to see the full diagram →</span>
              <span className="hidden md:inline">Hover a block to trace its connections</span>
            </figcaption>
          </figure>
        </Section>

        {/* Stack */}
        <Section index={4} title="Stack">
          <ul className="flex flex-wrap gap-2">
            {study.stack.map((t) => (
              <li
                key={t}
                className="cursor-default border border-paper/20 px-3 py-1.5 font-mono text-[12px] text-paper/85 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--c)] hover:text-[var(--c)]"
              >
                {t}
              </li>
            ))}
          </ul>
        </Section>

        {/* Next */}
        <Reveal>
          <nav aria-label="Next case study" className="mt-28 border-t border-paper/15 pt-8">
            <Link href={`/work/${next.id}`} data-cursor="Next" className="group block">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Next case study <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </p>
              <p className="display relative mt-4 inline-block text-[clamp(1.8rem,8vw,4.5rem)] transition-colors duration-300 group-hover:text-[var(--c)]">
                {next.title}
                <span className="absolute -bottom-2 left-0 h-[3px] w-full origin-left scale-x-0 bg-[var(--c)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
              </p>
            </Link>
          </nav>
        </Reveal>
      </main>
    </div>
  );
}

function Section({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  const id = title.toLowerCase().replace(/\W+/g, "-");
  return (
    <section aria-labelledby={id} className="mt-20 grid gap-6 border-t border-paper/15 pt-8 md:mt-24 md:grid-cols-[200px_1fr]">
      {/* min-w-0: grid items default to their content's min width, and the wide diagram
          would otherwise stretch the page past the screen on phones */}
      <Reveal className="min-w-0">
        <h2 id={id} className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <span className="text-[var(--c)]">{String(index).padStart(2, "0")}</span> {title}
        </h2>
      </Reveal>
      <Reveal delay={0.1} className="min-w-0">
        {children}
      </Reveal>
    </section>
  );
}
