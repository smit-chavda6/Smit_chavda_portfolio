"use client";

import { useMemo } from "react";
import ShaderCanvas from "./ShaderCanvas";

// Originkit "Predictive Arc": a band of square dots along an arc that bends toward the pointer.
// Ported from the original component onto the shared ShaderCanvas (same shader maths).

const FRAG = `
precision mediump float;
uniform vec2 uRes, uMouse;
uniform float uTime, uDpr, uMouseActive;
uniform float uDensity, uDotSize, uSpeed, uPeak, uHeight, uThick, uFall, uMouseRadius, uMouseStrength;
uniform vec3 uBg, uBase, uAccent, uHigh;

void main(){
  float pitch = min(uRes.x, uRes.y) / uDpr / uDensity;
  float cs = max(pitch * uDpr, 2.0);
  vec2 ci = floor(gl_FragCoord.xy / cs);
  vec2 cc = (ci + 0.5) * cs;

  float x = cc.x / uDpr;
  float y = (uRes.y - cc.y) / uDpr;
  float w = uRes.x / uDpr;
  float h = uRes.y / uDpr;
  float t = uTime * 0.9 * uSpeed;

  float normX = (x - w * 0.5) / (w * 0.75);
  float curveY = h * uPeak + normX * normX * (h * uHeight);

  float my = h - uMouse.y;
  float mdx = x - uMouse.x;
  float influence = uMouseStrength * uMouseActive * exp(-(mdx * mdx) / (2.0 * uMouseRadius * uMouseRadius + 1.0));
  curveY = mix(curveY, my, influence);

  float dist = abs(y - curveY);
  float th = (140.0 + (1.0 - abs(normX)) * 80.0) * uThick;

  vec3 col = uBg;
  if (dist < th) {
    float i = 1.0 - dist / th;
    i = i * 0.7 + sin(x * 0.015 + t) * cos(y * 0.02 + t) * 0.3 * i;
    i *= max(0.0, 1.0 - pow(abs(normX), uFall));
    if (i > 0.02) {
      float side = pitch * 1.2 * uDotSize * i * uDpr;
      vec2 d = abs(gl_FragCoord.xy - cc);
      float cov = 1.0 - smoothstep(side * 0.5 - 1.0, side * 0.5 + 1.0, max(d.x, d.y));
      vec3 ink = mix(uBase, uAccent, clamp(pow(i, 1.1), 0.0, 1.0));
      ink = mix(ink, uHigh, smoothstep(0.72, 1.0, i));
      col = mix(uBg, ink, cov * clamp(i * 1.6, 0.0, 1.0));
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export default function PredictiveArc({
  className = "",
  background = "var(--ink)",
  baseColor = "var(--glass)",
  accentColor = "var(--c)",
  highlight = "var(--paper)",
  density = 70,
  dotSize = 1,
  speed = 1,
  peak = 0.72,
  archHeight = 0.35,
  thickness = 1.3,
  falloff = 3,
  pointerRadius = 220,
  pointerStrength = 0.45,
}: {
  className?: string;
  background?: string;
  baseColor?: string;
  accentColor?: string;
  highlight?: string;
  density?: number;
  dotSize?: number;
  speed?: number;
  peak?: number;
  archHeight?: number;
  thickness?: number;
  falloff?: number;
  pointerRadius?: number;
  pointerStrength?: number;
}) {
  const params = useMemo(
    () => ({
      uBg: background,
      uBase: baseColor,
      uAccent: accentColor,
      uHigh: highlight,
      uDensity: density,
      uDotSize: dotSize,
      uSpeed: speed,
      uPeak: peak,
      uHeight: archHeight,
      uThick: thickness,
      uFall: falloff,
      uMouseRadius: pointerRadius,
      uMouseStrength: pointerStrength,
    }),
    [background, baseColor, accentColor, highlight, density, dotSize, speed, peak, archHeight, thickness, falloff, pointerRadius, pointerStrength]
  );
  return <ShaderCanvas fragment={FRAG} params={params} className={className} />;
}
