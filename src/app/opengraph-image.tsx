import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/lib/ogCard";

export const alt = "Smit Chavda — AI Engineer building generative-AI features and LLM systems";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgCard kicker="AI Engineer · Portfolio" title="Smit Chavda" subtitle="Generative-AI features, LLM gateways and the pipelines behind them." color="#9a86ff" />,
    size
  );
}
