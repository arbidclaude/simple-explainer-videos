import React from "react";

// Everything here draws in the 1280x720 stage space; the video scales it to 1920x1080.
export const FONT = "'Comic Neue', 'Comic Sans MS', cursive";
export const INK = "#1d1f23";
export const RED = "#c8102e";
export const MARKER_RED = "#8e1b2a";
export const BLUE = "#2a3fd0";
export const GREEN = "#1f9d55";
export const YELLOW = "#f5d000";

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
export const backOut = (u: number) => {
  const c = 1.70158;
  const v = clamp01(u) - 1;
  return 1 + (c + 1) * v * v * v + c * v * v;
};

// Fresh-chalk style hand jitter that is stable per key.
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
};

/** Pops its children in at `at` seconds (scale from 0.6 with a slight overshoot). */
export const Pop: React.FC<{
  t: number; at?: number; x: number; y: number; out?: number; children: React.ReactNode; dur?: number;
}> = ({ t, at = 0, x, y, out, children, dur = 0.28 }) => {
  if (t < at) return null;
  const u = (t - at) / dur;
  let s = 0.6 + 0.4 * backOut(u);
  let o = clamp01(u * 2);
  if (out !== undefined && t > out) {
    const v = clamp01((t - out) / 0.25);
    o *= 1 - v;
    s *= 1 - 0.2 * v;
  }
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {children}
    </g>
  );
};

/** A path that draws itself on like a marker stroke. */
export const Draw: React.FC<{
  t: number; at?: number; dur?: number; d: string; color?: string; width?: number; fill?: string;
}> = ({ t, at = 0, dur = 0.35, d, color = MARKER_RED, width = 5, fill = "none" }) => {
  if (t < at) return null;
  const u = easeOut((t - at) / dur);
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - u}
      stroke={color}
      strokeWidth={width}
      fill={fill}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};

/** Hand-drawn loop around a point, like the marker circles in the reference. */
export const MarkerCircle: React.FC<{
  t: number; at: number; x: number; y: number; rx: number; ry: number; color?: string; seed?: string;
}> = ({ t, at, x, y, rx, ry, color = MARKER_RED, seed = "c" }) => {
  const r = hash(seed + x + y);
  const pts: string[] = [];
  const n = 40;
  for (let i = 0; i <= n + 6; i++) {
    const a = -2.4 + (i / n) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * 0.06 + (i > n ? 0.08 : 0);
    pts.push(`${(x + Math.cos(a) * rx * k).toFixed(1)} ${(y + Math.sin(a) * ry * k).toFixed(1)}`);
  }
  return <Draw t={t} at={at} dur={0.45} d={"M" + pts.join(" L")} color={color} width={4.5} />;
};

export const Cross: React.FC<{ t: number; at: number; x: number; y: number; w: number; h?: number; color?: string }> = ({
  t, at, x, y, w, h, color = BLUE,
}) => {
  const hh = h ?? w;
  return (
    <g>
      <Draw t={t} at={at} dur={0.22} d={`M${x - w / 2} ${y - hh / 2} Q${x} ${y - 6} ${x + w / 2} ${y + hh / 2}`} color={color} width={5} />
      <Draw t={t} at={at + 0.18} dur={0.22} d={`M${x + w / 2} ${y - hh / 2} Q${x + 8} ${y} ${x - w / 2} ${y + hh / 2}`} color={color} width={5} />
    </g>
  );
};

export const Tick: React.FC<{ t: number; at: number; x: number; y: number; s?: number }> = ({ t, at, x, y, s = 1 }) => (
  <Draw t={t} at={at} dur={0.3} d={`M${x - 26 * s} ${y} L${x - 6 * s} ${y + 22 * s} L${x + 32 * s} ${y - 28 * s}`} color={GREEN} width={8} />
);

export const Txt: React.FC<{
  x: number; y: number; children: React.ReactNode; size?: number; color?: string; weight?: number; anchor?: "middle" | "start" | "end";
}> = ({ x, y, children, size = 30, color = INK, weight = 400, anchor = "middle" }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fill={color} fontWeight={weight} textAnchor={anchor} dominantBaseline="middle">
    {children}
  </text>
);

/** Label that pops in under/next to something. */
export const Label: React.FC<{ t: number; at: number; x: number; y: number; text: string; size?: number; color?: string; weight?: number }> = ({
  t, at, x, y, text, size = 34, color = INK, weight = 400,
}) => (
  <Pop t={t} at={at} x={x} y={y}>
    <Txt x={0} y={0} size={size} color={color} weight={weight}>{text}</Txt>
  </Pop>
);

// Tier colours for the badge corner, like the coloured corner on the CPU cards.
const TIER: Record<string, string> = {
  "60": "#7a8691", "75": "#3aa6a0", "100": "#4caf50", "120": "#2e9d4b", "144": "#2a6fdb", "165": "#6b4fd8", "180": "#8a3fd1",
  "240": "#f06a1d", "360": "#e0302b", "500": "#d81b78", "540": "#c2187a", "600": "#a3157e", "1000": "#d4a017",
};

/** The product "badge": the card that stands for a refresh rate all through its chapter. */
export const HzBadge: React.FC<{ hz: string; w?: number; sub?: string }> = ({ hz, w = 220, sub }) => {
  const h = w * 1.05;
  const c = TIER[hz] ?? "#e85d1f";
  const big = hz.length >= 4 ? w * 0.36 : w * 0.44;
  return (
    <g>
      <rect x={-w / 2 - 5} y={-h / 2 - 5} width={w + 10} height={h + 10} rx={8} fill="#b9bdc2" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill="#4b4d52" />
      <text x={-w / 2 + w * 0.08} y={-h / 2 + w * 0.15} fontFamily="Arial, Helvetica, sans-serif" fontWeight={700} fontSize={w * 0.1} fill="#fff" letterSpacing={1}>
        REFRESH
      </text>
      <circle cx={0} cy={-h * 0.02} r={w * 0.3} fill="none" stroke={c} strokeWidth={w * 0.07} opacity={0.9} strokeDasharray={`${w * 1.4} ${w * 0.5}`} transform="rotate(-50)" />
      <text x={0} y={-h * 0.02} fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={big} fill="#fff" textAnchor="middle" dominantBaseline="central">
        {hz}
      </text>
      <path d={`M${w / 2} ${h / 2 - w * 0.34} L${w / 2} ${h / 2} L${w / 2 - w * 0.46} ${h / 2} Z`} fill={c} />
      <text x={w / 2 - w * 0.12} y={h / 2 - w * 0.09} fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight={900} fontSize={w * 0.15} fill="#fff" textAnchor="middle">
        Hz
      </text>
      {sub ? (
        <text x={-w / 2 + w * 0.08} y={h / 2 - w * 0.09} fontFamily={FONT} fontWeight={700} fontSize={w * 0.11} fill="#fff">
          {sub}
        </text>
      ) : null}
    </g>
  );
};

/** A plain line-art monitor. `children` is drawn inside the screen (0..w, 0..h coords). */
export const Monitor: React.FC<{ w?: number; h?: number; children?: React.ReactNode; dark?: boolean; id?: string }> = ({
  w = 360, h = 210, children, dark, id = "m",
}) => {
  const clip = `clip-${id}`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} />
        </clipPath>
      </defs>
      <path d={`M${-w * 0.08} ${h / 2 + 12} L${-w * 0.05} ${h / 2 + 52} L${w * 0.05} ${h / 2 + 52} L${w * 0.08} ${h / 2 + 12}`} fill="#fff" stroke={INK} strokeWidth={4} />
      <rect x={-w * 0.2} y={h / 2 + 50} width={w * 0.4} height={10} rx={4} fill="#fff" stroke={INK} strokeWidth={4} />
      <rect x={-w / 2 - 12} y={-h / 2 - 12} width={w + 24} height={h + 24} rx={10} fill={INK} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={dark ? "#050507" : "#fff"} />
      <g clipPath={`url(#${clip})`}>
        <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>
      </g>
    </g>
  );
};

/** A chunky graphics card: board, two fans, bracket. */
export const GPU: React.FC<{ w?: number; spin?: number; color?: string }> = ({ w = 240, spin = 0, color = "#2b2d31" }) => {
  const h = w * 0.42;
  const fan = (cx: number) => (
    <g transform={`translate(${cx} 0) rotate(${spin})`}>
      <circle r={h * 0.36} fill="#55585e" stroke="#111" strokeWidth={3} />
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={`M0 0 Q${h * 0.15} ${-h * 0.12} ${h * 0.3} ${-h * 0.05}`} stroke="#c9ccd1" strokeWidth={4} fill="none" transform={`rotate(${a})`} />
      ))}
      <circle r={h * 0.07} fill="#c9ccd1" />
    </g>
  );
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={color} stroke="#111" strokeWidth={4} />
      {fan(-w * 0.23)}
      {fan(w * 0.23)}
      <rect x={-w / 2 - 14} y={-h / 2 - 6} width={12} height={h + 22} fill="#9aa0a6" stroke="#111" strokeWidth={3} />
      <rect x={-w * 0.3} y={h / 2} width={w * 0.5} height={9} fill="#d4a017" stroke="#111" strokeWidth={2} />
    </g>
  );
};

/** Simple stopwatch with a sweeping hand. */
export const Stopwatch: React.FC<{ r?: number; t: number; speed?: number }> = ({ r = 60, t, speed = 360 }) => (
  <g>
    <rect x={-10} y={-r - 26} width={20} height={16} rx={3} fill={INK} />
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + (i % 3 ? 14 : 20)} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r + 16} stroke={RED} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * speed})`} />
    <circle r={6} fill={INK} />
  </g>
);

export const PriceTag: React.FC<{ text: string; w?: number }> = ({ text, w = 150 }) => (
  <g transform="rotate(-8)">
    <path d={`M${-w / 2} -32 L${w / 2 - 22} -32 L${w / 2} 0 L${w / 2 - 22} 32 L${-w / 2} 32 Z`} fill="#fff3c4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={w / 2 - 26} cy={0} r={6} fill="#fff" stroke={INK} strokeWidth={3} />
    <Txt x={-10} y={2} size={34} weight={700}>{text}</Txt>
  </g>
);

/** Fake OS settings panel with a refresh-rate dropdown. */
export const SettingsPanel: React.FC<{ value: string; title?: string; rows?: [string, string][]; w?: number }> = ({
  value, title = "Display settings", rows, w = 520,
}) => {
  const r = rows ?? [["Resolution", "1920 x 1080"], ["Refresh rate", value]];
  const h = 90 + r.length * 62;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#f3f4f6" stroke={INK} strokeWidth={4} />
      <rect x={-w / 2} y={-h / 2} width={w} height={46} rx={14} fill="#dfe3ea" stroke={INK} strokeWidth={4} />
      <Txt x={-w / 2 + 24} y={-h / 2 + 24} size={24} anchor="start" weight={700}>{title}</Txt>
      {r.map(([k, v], i) => {
        const y = -h / 2 + 90 + i * 62;
        return (
          <g key={k}>
            <Txt x={-w / 2 + 28} y={y} size={26} anchor="start">{k}</Txt>
            <rect x={w / 2 - 220} y={y - 22} width={192} height={44} rx={8} fill="#fff" stroke="#8a8f98" strokeWidth={3} />
            <Txt x={w / 2 - 136} y={y + 1} size={26} weight={700}>{v}</Txt>
            <path d={`M${w / 2 - 56} ${y - 5} L${w / 2 - 47} ${y + 5} L${w / 2 - 38} ${y - 5}`} stroke={INK} strokeWidth={3} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** The recurring "Now, should you buy X Hz?" card. */
export const BuyCard: React.FC<{ t: number; hz: string; badge: string }> = ({ t, hz, badge }) => (
  <g>
    <Pop t={t} at={0} x={640} y={330}>
      <HzBadge hz={badge} w={230} />
    </Pop>
    <Label t={t} at={0.15} x={640} y={150} text="Should you buy" size={56} weight={700} />
    <Label t={t} at={0.35} x={640} y={530} text={`${hz} Hz?`} size={64} weight={700} color={RED} />
    {[[-1, 0.5], [1, 0.65]].map(([side, at]) => (
      <Pop key={side} t={t} at={at} x={640 + side * 250} y={330}>
        <Txt x={0} y={0} size={150} weight={700} color={BLUE}>?</Txt>
      </Pop>
    ))}
  </g>
);

/** Outlined "sticker" word used for chapter transitions. */
export const Sticker: React.FC<{ text: string; size?: number }> = ({ text, size = 120 }) => (
  <text
    x={0}
    y={0}
    fontFamily={FONT}
    fontWeight={700}
    fontSize={size}
    textAnchor="middle"
    dominantBaseline="middle"
    fill="#fff"
    stroke={INK}
    strokeWidth={size * 0.09}
    paintOrder="stroke"
    strokeLinejoin="round"
  >
    {text}
  </text>
);
