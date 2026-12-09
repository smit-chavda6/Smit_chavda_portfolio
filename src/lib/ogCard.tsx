// Shared social-card artwork (1200×630) for opengraph-image routes.

export const OG_SIZE = { width: 1200, height: 630 };

// Particle core like the site's hero: a Fibonacci sphere projected to 2D
function core(color: string) {
  const n = 220, r = 190, cx = 210, cy = 210;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const dots = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), t = golden * i;
    const z = (Math.sin(t) * rr + 1) / 2;
    dots.push(
      <circle key={i} cx={cx + Math.cos(t) * rr * r} cy={cy + y * r} r={1.4 + z * 3} fill={z > 0.7 ? color : "#e9e4dc"} opacity={0.25 + z * 0.75} />
    );
  }
  return (
    <svg width="420" height="420" viewBox="0 0 420 420">
      {dots}
    </svg>
  );
}

export function OgCard({ kicker, title, subtitle, color }: { kicker: string; title: string; subtitle: string; color: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "radial-gradient(ellipse 70% 80% at 80% 50%, #15121f 0%, #050507 70%)",
        color: "#e9e4dc",
        fontFamily: "sans-serif",
        padding: 72,
      }}
    >
      <div style={{ position: "absolute", right: 40, top: 105, display: "flex" }}>{core(color)}</div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, height: "100%" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color }}>{kicker}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* one span per word so a wrapped title keeps the accent dot on its last word */}
          <div style={{ display: "flex", flexWrap: "wrap", columnGap: 24, fontSize: title.length > 10 ? 80 : 96, fontWeight: 800, lineHeight: 1, letterSpacing: -3, textTransform: "uppercase" }}>
            {title.split(" ").map((word, i, words) => (
              <span key={i} style={{ display: "flex" }}>
                {word}
                {i === words.length - 1 && <span style={{ color }}>.</span>}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, lineHeight: 1.35, color: "#bdb8b0" }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: "#8a8780" }}>
          Smit Chavda · github.com/smit-chavda6
        </div>
      </div>
    </div>
  );
}
