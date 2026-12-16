import React from "react";
import { BLUE, FONT, GREEN, INK, Pop, RED, Txt, YELLOW, clamp01, easeOut } from "../kit";

// Drawings for "Every Power Supply Rating Explained". All designed for this channel:
// the medals are our own coin-on-a-ribbon, not the 80 Plus program's logo.

export const HEAT = "#f0781e";

export type Tier = "white" | "bronze" | "silver" | "gold" | "platinum" | "titanium" | "ruby";
export const TIERS: Record<Tier, { name: string; fill: string; dark: string; n: number }> = {
  white: { name: "80 PLUS", fill: "#f7f7f5", dark: "#9a9a96", n: 80 },
  bronze: { name: "BRONZE", fill: "#d08a4a", dark: "#8a5220", n: 85 },
  silver: { name: "SILVER", fill: "#d3d6dc", dark: "#868b94", n: 88 },
  gold: { name: "GOLD", fill: "#f4c935", dark: "#b8860b", n: 90 },
  platinum: { name: "PLATINUM", fill: "#dfe7f0", dark: "#7d8fa3", n: 92 },
  titanium: { name: "TITANIUM", fill: "#8a9098", dark: "#3e434a", n: 94 },
  ruby: { name: "RUBY", fill: "#e0457b", dark: "#8e0e3c", n: 96 },
};

/** Our medal: a coin hanging from a striped ribbon, the score in the middle, the name on a banner. */
export const Medal: React.FC<{ tier: Tier; w?: number; num?: boolean }> = ({ tier, w = 200, num = true }) => {
  const m = TIERS[tier];
  const r = w * 0.42;
  const sw = Math.max(3, w * 0.025);
  const top = -r - w * 0.55;
  return (
    <g>
      {/* ribbon: two straps meeting behind the coin */}
      <path d={`M${-w * 0.3} ${top} L${-w * 0.06} ${top} L${w * 0.1} ${-r * 0.6} L${-w * 0.12} ${-r * 0.6} Z`} fill={BLUE} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M${w * 0.3} ${top} L${w * 0.06} ${top} L${-w * 0.1} ${-r * 0.6} L${w * 0.12} ${-r * 0.6} Z`} fill={RED} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <circle r={r} fill={m.fill} stroke={INK} strokeWidth={sw * 1.3} />
      <circle r={r * 0.8} fill="none" stroke={m.dark} strokeWidth={sw} strokeDasharray={`${r * 0.12} ${r * 0.1}`} />
      {/* shine */}
      <path d={`M${-r * 0.55} ${-r * 0.35} Q${-r * 0.45} ${-r * 0.6} ${-r * 0.2} ${-r * 0.68}`} stroke="#fff" strokeWidth={sw * 1.4} fill="none" strokeLinecap="round" opacity={0.8} />
      {num ? (
        <text x={0} y={-r * 0.05} fontFamily={FONT} fontWeight={700} fontSize={r * 0.95} fill={tier === "titanium" || tier === "ruby" ? "#fff" : INK} textAnchor="middle" dominantBaseline="central">
          {m.n}
        </text>
      ) : null}
      {/* name banner across the bottom of the coin */}
      <g transform={`translate(0 ${r * 0.82})`}>
        <path d={`M${-w * 0.5} ${-w * 0.09} L${w * 0.5} ${-w * 0.09} L${w * 0.44} 0 L${w * 0.5} ${w * 0.09} L${-w * 0.5} ${w * 0.09} L${-w * 0.44} 0 Z`} fill="#fff" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <text x={0} y={2} fontFamily={FONT} fontWeight={700} fontSize={w * (m.name.length > 7 ? 0.1 : 0.12)} fill={INK} textAnchor="middle" dominantBaseline="middle">
          {m.name}
        </text>
      </g>
    </g>
  );
};

/** Lightning bolt, centred, about s px tall. */
export const Bolt: React.FC<{ s?: number; fill?: string; stroke?: string }> = ({ s = 30, fill = YELLOW, stroke = INK }) => {
  const k = s / 30;
  return (
    <path
      d="M3 -15 L-8 2 L-1 2 L-4 15 L8 -3 L1 -3 Z"
      transform={`scale(${k})`}
      fill={fill}
      stroke={stroke}
      strokeWidth={2.2 / k}
      strokeLinejoin="round"
    />
  );
};

/** A wavy heat line. */
export const Heat: React.FC<{ h?: number; w?: number; phase?: number; color?: string; width?: number }> = ({ h = 60, w = 8, phase = 0, color = HEAT, width = 5 }) => {
  const pts: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const y = -(i / 12) * h;
    pts.push(`${(Math.sin(i * 0.9 + phase) * w).toFixed(1)} ${y.toFixed(1)}`);
  }
  return <path d={"M" + pts.join(" L")} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

/** Several heat lines drifting up from a point. */
export const HeatRising: React.FC<{ t: number; at?: number; n?: number; spread?: number; h?: number }> = ({ t, at = 0, n = 3, spread = 60, h = 70 }) => {
  if (t < at) return null;
  const o = clamp01((t - at) / 0.4);
  return (
    <g opacity={o}>
      {Array.from({ length: n }).map((_, i) => {
        const x = n === 1 ? 0 : -spread / 2 + (i * spread) / (n - 1);
        const lift = ((t * 30 + i * 17) % 30) * 0.6;
        return (
          <g key={i} transform={`translate(${x} ${-lift})`}>
            <Heat h={h} phase={t * 5 + i} />
          </g>
        );
      })}
    </g>
  );
};

/** The power supply box, seen from the fan side. Optional medal sticker. */
export const PSU: React.FC<{ w?: number; t?: number; tier?: Tier; spin?: number; glow?: number }> = ({ w = 260, t = 0, tier, spin = 1, glow = 0 }) => {
  const h = w * 0.62;
  const fr = h * 0.36;
  const fx = w * 0.14;
  return (
    <g>
      {glow > 0 ? <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={22} fill={HEAT} opacity={0.18 * glow} /> : null}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#3a3d42" stroke={INK} strokeWidth={5} />
      <g transform={`translate(${fx} 0)`}>
        <circle r={fr} fill="#2a2c30" stroke="#9aa0a8" strokeWidth={3} />
        <circle r={fr * 0.66} fill="none" stroke="#9aa0a8" strokeWidth={2} />
        <g transform={`rotate(${t * 360 * spin})`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M0 0 Q${fr * 0.3} ${-fr * 0.3} ${fr * 0.08} ${-fr * 0.85}`} stroke="#c7ccd3" strokeWidth={5} fill="none" strokeLinecap="round" transform={`rotate(${i * 72})`} />
          ))}
        </g>
        <circle r={fr * 0.16} fill="#9aa0a8" />
      </g>
      {/* power socket and switch */}
      <rect x={-w / 2 + w * 0.08} y={h * 0.08} width={w * 0.16} height={h * 0.26} rx={4} fill="#1d1f23" stroke="#9aa0a8" strokeWidth={2} />
      <rect x={-w / 2 + w * 0.28} y={h * 0.12} width={w * 0.07} height={h * 0.18} rx={2} fill={RED} />
      {tier ? (
        <g transform={`translate(${-w / 2 + w * 0.2} ${-h * 0.12}) scale(${(w / 260) * 0.36})`}>
          <Medal tier={tier} w={160} num={false} />
        </g>
      ) : (
        <Txt x={-w / 2 + w * 0.2} y={-h * 0.18} size={w * 0.08} color="#c7ccd3" weight={700}>PSU</Txt>
      )}
    </g>
  );
};

/** Wall socket. */
export const Socket: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-70} width={100} height={140} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={-22} y={-35} width={10} height={26} rx={3} fill={INK} />
    <rect x={12} y={-35} width={10} height={26} rx={3} fill={INK} />
    <path d="M-9 18 a9 9 0 0 1 18 0 v10 h-18 Z" fill={INK} />
  </g>
);

/** PC tower with a glowing fan. */
export const Tower: React.FC<{ s?: number; t?: number; on?: boolean }> = ({ s = 1, t = 0, on = true }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-100} width={120} height={200} rx={10} fill="#f3f4f6" stroke={INK} strokeWidth={5} />
    <rect x={-44} y={-82} width={88} height={110} rx={6} fill="#dfe8ff" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-27} r={30} fill="none" stroke={on ? BLUE : "#9aa0a8"} strokeWidth={4} />
    <g transform={`translate(0 -27) rotate(${on ? t * 300 : 0})`}>
      {[0, 1, 2].map((i) => (
        <path key={i} d="M0 0 Q10 -10 2 -24" stroke={on ? BLUE : "#9aa0a8"} strokeWidth={4} fill="none" strokeLinecap="round" transform={`rotate(${i * 120})`} />
      ))}
    </g>
    <rect x={-44} y={46} width={88} height={34} rx={4} fill="#3a3d42" stroke={INK} strokeWidth={3} />
    <circle cx={36} cy={-88} r={5} fill={on ? GREEN : "#9aa0a8"} />
  </g>
);

/** A flowing arrow with small bolts riding along it. */
export const FlowArrow: React.FC<{ t: number; x1: number; x2: number; y: number; at?: number; label?: string; color?: string; n?: number }> = ({
  t, x1, x2, y, at = 0, label, color = INK, n = 4,
}) => {
  if (t < at) return null;
  const u = easeOut((t - at) / 0.45);
  const xe = x1 + (x2 - x1) * u;
  return (
    <g>
      <path d={`M${x1} ${y} L${xe} ${y}`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${xe - 18} ${y - 14} L${xe} ${y} L${xe - 18} ${y + 14}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {u >= 1
        ? Array.from({ length: n }).map((_, i) => {
            const p = ((t * 0.7 + i / n) % 1);
            return (
              <g key={i} transform={`translate(${x1 + 20 + p * (x2 - x1 - 50)} ${y})`} opacity={Math.sin(p * Math.PI)}>
                <Bolt s={26} />
              </g>
            );
          })
        : null}
      {label ? (
        <Txt x={(x1 + x2) / 2} y={y - 44} size={40} weight={700} color={color}>{label}</Txt>
      ) : null}
    </g>
  );
};

/**
 * The "out of every 100 watts" grid: 100 bolts; the last (100 - keep) turn into heat and float away.
 * Centred on (0,0), about 10*cell wide.
 */
export const BoltGrid: React.FC<{ t: number; keep: number; at?: number; leaveAt?: number; cell?: number }> = ({ t, keep, at = 0, leaveAt = 1.2, cell = 34 }) => {
  const items = [];
  for (let i = 0; i < 100; i++) {
    const col = i % 10, row = Math.floor(i / 10);
    const x = (col - 4.5) * cell, y = (row - 4.5) * cell;
    const appear = at + (i / 100) * 0.6;
    if (t < appear) continue;
    const pop = clamp01((t - appear) / 0.15);
    const lost = i >= keep;
    const v = lost ? clamp01((t - leaveAt - (i - keep) * 0.05) / 0.9) : 0;
    items.push(
      <g key={i} transform={`translate(${x + Math.sin(v * 9 + i) * 8 * v} ${y - v * 200}) scale(${pop})`} opacity={1 - v * 0.9}>
        {v > 0 ? <Heat h={cell * 0.8} w={4} phase={i + t * 5} width={4} /> : <Bolt s={cell * 0.95} />}
      </g>,
    );
  }
  return <g>{items}</g>;
};

/** Paper bill with a total. */
export const Bill: React.FC<{ text: string; s?: number; size?: number }> = ({ text, s = 1, size = 44 }) => (
  <g transform={`scale(${s}) rotate(4)`}>
    <path d="M-90 -120 L90 -120 L90 110 L70 125 L50 110 L30 125 L10 110 L-10 125 L-30 110 L-50 125 L-70 110 L-90 125 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Txt x={0} y={-90} size={26} weight={700}>ELECTRICITY</Txt>
    {[-50, -20, 10].map((y) => (
      <line key={y} x1={-65} y1={y} x2={65} y2={y} stroke="#b9bdc2" strokeWidth={5} strokeLinecap="round" />
    ))}
    <Txt x={0} y={70} size={size} weight={700} color={RED}>{text}</Txt>
  </g>
);

/** Thermometer filled to level 0..1. */
export const Thermo: React.FC<{ level: number; s?: number }> = ({ level, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-18} y={-110} width={36} height={170} rx={18} fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={-8} y={50 - 150 * level} width={16} height={150 * level + 10} rx={8} fill={RED} />
    <circle cx={0} cy={72} r={30} fill={RED} stroke={INK} strokeWidth={5} />
  </g>
);

/** Half-circle gauge with a needle at value 0..1. */
export const Gauge: React.FC<{ value: number; s?: number; label?: string }> = ({ value, s = 1, label }) => (
  <g transform={`scale(${s})`}>
    <path d="M-120 0 A120 120 0 0 1 120 0" fill="#fff" stroke={INK} strokeWidth={6} />
    <path d="M-120 0 A120 120 0 0 1 -60 -104" fill="none" stroke="#9fd3a8" strokeWidth={16} />
    <path d="M-60 -104 A120 120 0 0 1 60 -104" fill="none" stroke={GREEN} strokeWidth={16} />
    <path d="M60 -104 A120 120 0 0 1 120 0" fill="none" stroke="#9fd3a8" strokeWidth={16} />
    <line x1={0} y1={0} x2={0} y2={-100} stroke={RED} strokeWidth={7} strokeLinecap="round" transform={`rotate(${-90 + value * 180})`} />
    <circle r={12} fill={INK} />
    <Txt x={-120} y={30} size={24}>0%</Txt>
    <Txt x={120} y={30} size={24}>100%</Txt>
    {label ? <Txt x={0} y={44} size={34} weight={700}>{label}</Txt> : null}
  </g>
);

/** Plain fan that spins at `speed` turns per second. */
export const Fan: React.FC<{ t: number; speed?: number; r?: number }> = ({ t, speed = 2, r = 70 }) => (
  <g>
    <rect x={-r - 12} y={-r - 12} width={2 * r + 24} height={2 * r + 24} rx={16} fill="#f3f4f6" stroke={INK} strokeWidth={5} />
    <circle r={r} fill="#fff" stroke={INK} strokeWidth={4} />
    <g transform={`rotate(${t * 360 * speed})`}>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0 0 Q${r * 0.5} ${-r * 0.2} ${r * 0.25} ${-r * 0.9} Q${-r * 0.05} ${-r * 0.5} 0 0`} fill="#c7ccd3" stroke={INK} strokeWidth={3} transform={`rotate(${i * 90})`} />
      ))}
    </g>
    <circle r={r * 0.15} fill={INK} />
  </g>
);

/** Old light bulb, glowing. */
export const Bulb: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={95 + Math.sin(t * 6) * 6} fill={YELLOW} opacity={0.25} />
    <path d="M-45 20 C-75 -10 -60 -80 0 -80 C60 -80 75 -10 45 20 L30 45 L-30 45 Z" fill="#fff6b0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-15 40 L-10 0 L0 15 L10 0 L15 40" stroke={HEAT} strokeWidth={4} fill="none" strokeLinejoin="round" />
    <rect x={-30} y={45} width={60} height={34} rx={6} fill="#c7ccd3" stroke={INK} strokeWidth={5} />
    <line x1={-30} y1={62} x2={30} y2={62} stroke={INK} strokeWidth={3} />
  </g>
);

/** The recurring "Now, should you buy ...?" card for this video. */
export const BuyMedal: React.FC<{ t: number; tier: Tier }> = ({ t, tier }) => (
  <g>
    <Pop t={t} at={0} x={640} y={380}>
      <Medal tier={tier} w={230} />
    </Pop>
    <Pop t={t} at={0.15} x={640} y={130}>
      <Txt x={0} y={0} size={56} weight={700}>Should you buy</Txt>
    </Pop>
    {[[-1, 0.45], [1, 0.6]].map(([side, at]) => (
      <Pop key={side} t={t} at={at} x={640 + side * 260} y={360}>
        <Txt x={0} y={0} size={150} weight={700} color={BLUE}>?</Txt>
      </Pop>
    ))}
  </g>
);
