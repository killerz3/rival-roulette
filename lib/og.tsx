import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogAlt = "Rival Roulette: the Marvel Rivals random hero picker";

/** The site's share card. Text and shapes only, so it never depends on a remote image at build time. */
export function ogImage() {
  const roles = [
    { label: "VANGUARD", color: "#4ea8ff" },
    { label: "DUELIST", color: "#ff5a6e" },
    { label: "STRATEGIST", color: "#3ddc97" },
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(900px 500px at 85% 20%, rgba(255,61,85,0.35), transparent 70%), linear-gradient(135deg, #121629 0%, #05060c 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, border: "6px solid #ffc53d", display: "flex", alignItems: "center", justifyContent: "center", background: "#121629" }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: "#ffc53d" }} />
          </div>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>
            RIVAL<span style={{ color: "#ffc53d" }}>ROULETTE</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 34, color: "#ffc53d", fontWeight: 700, letterSpacing: 4 }}>MARVEL RIVALS</div>
          <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1, letterSpacing: -3, fontStyle: "italic" }}>RANDOM HERO PICKER</div>
          <div style={{ fontSize: 32, color: "rgba(255,255,255,0.7)", marginTop: 20 }}>
            Spin a hero · Party randomizer · Meta stats · Ability quiz
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {roles.map(r => (
            <div
              key={r.label}
              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 999, border: `3px solid ${r.color}`, color: r.color, fontSize: 26, fontWeight: 800 }}
            >
              <div style={{ width: 14, height: 14, borderRadius: 7, background: r.color }} />
              {r.label}
            </div>
          ))}
          <div style={{ display: "flex", marginLeft: "auto", alignItems: "center", fontSize: 26, color: "rgba(255,255,255,0.55)" }}>rival-roulette.kz3.dev</div>
        </div>
      </div>
    ),
    ogSize
  );
}
