import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/lib/ogCard";
import { caseStudies } from "@/lib/caseStudies";
import { projects, scenes } from "@/lib/data";

export const alt = "Case study by Smit Chavda";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = projects.find((p) => p.id === id);
  const study = caseStudies.find((c) => c.id === id);
  const color = scenes.find((s) => s.id === id)?.color ?? "#9a86ff";

  return new ImageResponse(
    <OgCard
      kicker={`Case study · ${project?.category ?? "Project"}`}
      title={project?.title ?? "Case study"}
      subtitle={study?.tagline ?? ""}
      color={color}
    />,
    size
  );
}
