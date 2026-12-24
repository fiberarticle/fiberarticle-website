import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { ramp, settle, T } from "./timeline";

/** The four agents, with the icons and colours they have in the app. */
const AGENTS = [
  // The Agent's icon is a filled shape and is drawn below.
  { name: "Agent", colour: "", icon: [] },
  { name: "Researcher", colour: "#fca91e", icon: ["m21 21-4.34-4.34", "M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0"] },
  { name: "Literature Reviewer", colour: "#50c158", icon: ["M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1", "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", "m9 14 2 2 4-4"] },
  { name: "Article Writer", colour: "#ff7db1", icon: ["M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"] },
];

export function EndCard({ t }: { t: number }) {
  if (t < T.end) return null;
  const rise = (from: number) => {
    const k = settle(t, T.end + from, 0.9);
    return { opacity: ramp(t, T.end + from, 0.45) * (1 - ramp(t, T.stop - 0.85, 0.35)), translate: `0 ${interpolate(k, [0, 1], [18, 0])}px` };
  };
  return (
    <AbsoluteFill
      className="film"
      style={{
        background: "var(--background)",
        color: "var(--foreground)",
        fontFamily: "var(--font-sans)",
        opacity: ramp(t, T.end, 0.5),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18, ...rise(0.2) }}>
        <Img src={staticFile("media/d5156da1.svg")} style={{ width: 104, height: 104 }} />
        <span
          style={{
            fontSize: 76,
            fontWeight: 600,
            letterSpacing: "-0.025em",
            lineHeight: 1.2,
            color: "transparent",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            backgroundImage: "linear-gradient(to right, #b3782d 0%, #c2842b 62%, #fca91e 100%)",
          }}
        >
          Fiberarticle
        </span>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 34 }}>
        {AGENTS.map((a, i) => (
          <div
            key={a.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 22px 12px 18px",
              borderRadius: 999,
              border: "1px solid var(--border)",
              background: "var(--card)",
              fontSize: 23,
              fontWeight: 500,
              ...rise(0.42 + i * 0.1),
            }}
          >
            {a.icon.length ? (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={a.colour} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {a.icon.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 512 512">
                <defs>
                  <linearGradient id="end-agent" gradientUnits="userSpaceOnUse" x1="90" y1="50" x2="456" y2="516">
                    <stop offset="0" stopColor="#64b5f6" />
                    <stop offset="1" stopColor="#1976d2" />
                  </linearGradient>
                </defs>
                <g fill="url(#end-agent)">
                  <circle cx="256" cy="124" r="124" />
                  <path d="M167 266C142 253 121 260 106 273C62 315 36 372 36 435V462C36 490 58 512 86 512H426C454 512 476 490 476 462V435C476 372 450 315 406 273C391 260 370 253 345 266C318 283 288 292 256 292C224 292 194 283 167 266Z" />
                </g>
              </svg>
            )}
            {a.name}
          </div>
        ))}
      </div>
      <p style={{ margin: "36px 0 0", fontSize: 27, lineHeight: 1.45, maxWidth: 760, textAlign: "center", color: "var(--muted-foreground)", ...rise(0.8) }}>
        AI Agents who researches, performs literature reviews, and writes publication-ready manuscripts.
      </p>
      <p style={{ margin: "22px 0 0", fontSize: 27, fontWeight: 600, ...rise(0.95) }}>fiberarticle.com</p>
    </AbsoluteFill>
  );
}
