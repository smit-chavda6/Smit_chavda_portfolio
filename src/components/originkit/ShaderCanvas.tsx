"use client";

import { useEffect, useRef } from "react";

// Minimal full-screen fragment-shader canvas shared by the Originkit effects.
// - Common uniforms: uRes (px), uDpr, uTime (s), uMouse (CSS px, origin bottom-left), uMouseActive (0..1)
// - `params`: extra uniforms; numbers → float, colour strings (#hex or var(--token)) → vec3.
//   var(--token) is read from the canvas element, so it follows the theme and scoped tokens like --c.
// - Pauses while off-screen or in a hidden tab, caps the frame rate, and draws one still
//   frame for visitors who prefer reduced motion.

export type ShaderParams = Record<string, number | string>;

const VERT = "attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}";

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error("ShaderCanvas:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function toRgb(value: string, el: Element): [number, number, number] {
  let v = value.trim();
  const m = v.match(/^var\((--[\w-]+)\)$/);
  if (m) v = getComputedStyle(el).getPropertyValue(m[1]).trim();
  let hex = v.startsWith("#") ? v.slice(1) : "";
  if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
  if (hex.length >= 6) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  return [0, 0, 0];
}

export default function ShaderCanvas({
  fragment,
  params,
  fps = 30,
  className = "",
  interactive = true,
}: {
  fragment: string;
  params: ShaderParams;
  fps?: number;
  className?: string;
  interactive?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paramsRef = useRef(params);
  const dirtyRef = useRef(true);

  useEffect(() => {
    paramsRef.current = params;
    dirtyRef.current = true;
  }, [params]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("ShaderCanvas link:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const locs = new Map<string, WebGLUniformLocation | null>();
    const loc = (name: string) => {
      if (!locs.has(name)) locs.set(name, gl.getUniformLocation(prog, name));
      return locs.get(name) ?? null;
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, a: 0, ta: 0 };
    const colors = new Map<string, [number, number, number]>();

    const resolveColors = () => {
      colors.clear();
      for (const [k, v] of Object.entries(paramsRef.current)) if (typeof v === "string") colors.set(k, toRgb(v, canvas));
      dirtyRef.current = false;
    };
    // Theme switches change the CSS tokens the colours come from
    const themeWatch = new MutationObserver(() => (dirtyRef.current = true));
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = r.height - (e.clientY - r.top);
      pointer.ta = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom ? 1 : 0;
    };
    const onLeave = () => (pointer.ta = 0);
    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    let raf = 0;
    let last = performance.now();
    let lastDraw = 0;
    let time = 0;
    const frameMs = 1000 / fps;

    let visible = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(wrap);

    function draw(dt: number) {
      if (dirtyRef.current) resolveColors();
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      const w = Math.max(1, Math.round(wrap!.clientWidth * dpr));
      const h = Math.max(1, Math.round(wrap!.clientHeight * dpr));
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w;
        canvas!.height = h;
      }
      gl!.viewport(0, 0, w, h);
      const k = Math.min(1, dt * 10);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      pointer.a += (pointer.ta - pointer.a) * Math.min(1, dt * 5);
      gl!.uniform2f(loc("uRes"), w, h);
      gl!.uniform1f(loc("uDpr"), dpr);
      gl!.uniform1f(loc("uTime"), time);
      gl!.uniform2f(loc("uMouse"), pointer.x, pointer.y);
      gl!.uniform1f(loc("uMouseActive"), pointer.a);
      for (const [name, value] of Object.entries(paramsRef.current)) {
        if (typeof value === "number") gl!.uniform1f(loc(name), value);
        else {
          const c = colors.get(name) ?? [0, 0, 0];
          gl!.uniform3f(loc(name), c[0], c[1], c[2]);
        }
      }
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    function frame(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(frame);
      if (now - lastDraw < frameMs) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      lastDraw = now;
      if (!reduce) time += dt;
      draw(dt);
      if (reduce && !interactive) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
    const onVisibility = () => {
      if (!document.hidden && visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      themeWatch.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [fragment, fps, interactive]);

  return (
    <div ref={wrapRef} aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
