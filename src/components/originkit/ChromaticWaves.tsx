"use client";

import { useMemo } from "react";
import ShaderCanvas from "./ShaderCanvas";

// Originkit "Chromatic Waves": a dot grid swept by two diagonal waves, colour-shifting
// between two tints. Ported from the original 2D-canvas loop to one fragment shader,
// with a pointer lens that swells and brightens the dots under the cursor.

const FRAG = `
precision mediump float;
uniform vec2 uRes, uMouse;
uniform float uTime, uDpr, uMouseActive, uSpacing, uIntensity;
uniform vec3 uBg, uTintA, uTintB;

void main(){
  float cs = uSpacing * uDpr;
  vec2 ci = floor(gl_FragCoord.xy / cs);
  vec2 cc = (ci + 0.5) * cs;
  float x = cc.x / uDpr;
  float y = (uRes.y - cc.y) / uDpr;
  float t = uTime * 1.2;

  float dist = (x + y) * 0.005;
  float wave = (sin(dist - t) + sin(dist * 0.8 - t * 1.5)) * 0.5;

  // pointer lens
  vec2 m = vec2(uMouse.x, uRes.y / uDpr - uMouse.y);
  float lens = uMouseActive * exp(-dot(vec2(x, y) - m, vec2(x, y) - m) / (2.0 * 130.0 * 130.0));
  wave = max(wave, 0.0) + lens * 0.9;

  vec3 col = uBg;
  if (wave > 0.1) {
    float r = min(wave, 1.5) * 3.6 * uDpr;
    float d = length(gl_FragCoord.xy - cc);
    float cov = 1.0 - smoothstep(r - 1.0, r + 1.0, d);
    vec3 tint = mix(uTintA, uTintB, 0.5 + 0.5 * sin(dist - t * 0.8 + 2.0));
    col = mix(uBg, tint, cov * clamp(wave, 0.0, 1.0) * uIntensity);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export default function ChromaticWaves({
  className = "",
  background = "var(--ink)",
  tintA = "var(--c)",
  tintB = "var(--paper)",
  spacing = 18,
  intensity = 0.85,
}: {
  className?: string;
  background?: string;
  tintA?: string;
  tintB?: string;
  spacing?: number;
  intensity?: number;
}) {
  const params = useMemo(
    () => ({ uBg: background, uTintA: tintA, uTintB: tintB, uSpacing: spacing, uIntensity: intensity }),
    [background, tintA, tintB, spacing, intensity]
  );
  return <ShaderCanvas fragment={FRAG} params={params} className={className} fps={30} />;
}
