import React from "react";
import { BLUE, FONT, GREEN, INK, Pop, RED, Txt, YELLOW, clamp01, easeOut } from "../kit";

// Drawings for "Every Polling Rate Explained". The rate "badge" is a doodle mouse with the number on it,
// designed for this channel rather than taken from any reference video.

export const RATES = ["125", "250", "500", "1000", "2000", "4000", "8000"] as const;
export type Rate = (typeof RATES)[number];
export const RATE_COLOR: Record<Rate, string> = {
  "125": "#9aa0a8", "250": "#3aa6a0", "500": "#2e9d4b", "1000": BLUE, "2000": "#7a4fd8", "4000": "#f06a1d", "8000": RED,
};
export const ms = (hz: number) => {
  const v = 1000 / hz;
  return v >= 1 ? `${v}` : v.toString().replace(/^0/, "0");
};

/** A computer mouse seen from above, cable curling off the top. Number on the body when `rate` is given. */
export const Mouse: React.FC<{ w?: number; rate?: Rate; color?: string; cable?: boolean; crown?: boolean }> = ({
  w = 200, rate, color, cable = true, crown = false,
}) => {
  const h = w * 1.45;
  const c = color ?? (rate ? RATE_COLOR[rate] : "#c7ccd3");
  const sw = Math.max(3, w * 0.03);
  const body = `M0 ${-h / 2} C${w * 0.52} ${-h / 2} ${w / 2} ${-h * 0.1} ${w / 2} ${h * 0.12} C${w / 2} ${h * 0.42} ${w * 0.28} ${h / 2} 0 ${h / 2} C${-w * 0.28} ${h / 2} ${-w / 2} ${h * 0.42} ${-w / 2} ${h * 0.12} C${-w / 2} ${-h * 0.1} ${-w * 0.52} ${-h / 2} 0 ${-h / 2} Z`;
  const big = rate && rate.length >= 4 ? w * 0.3 : w * 0.38;
  return (
    <g>
      {cable ? (
        <path d={`M0 ${-h / 2} C0 ${-h / 2 - w * 0.3} ${w * 0.35} ${-h / 2 - w * 0.2} ${w * 0.3} ${-h / 2 - w * 0.55}`} stroke={INK} strokeWidth={sw} fill="none" strokeLinecap="round" />
      ) : null}
      <path d={body} fill="#fff" stroke={INK} strokeWidth={sw * 1.2} strokeLinejoin="round" />
      {/* coloured palm area */}
      <path d={`M${-w / 2 + sw} ${h * 0.02} L${w / 2 - sw} ${h * 0.02} C${w / 2 - sw} ${h * 0.4} ${w * 0.26} ${h / 2 - sw} 0 ${h / 2 - sw} C${-w * 0.26} ${h / 2 - sw} ${-w / 2 + sw} ${h * 0.4} ${-w / 2 + sw} ${h * 0.02} Z`} fill={c} opacity={0.9} />
      <path d={body} fill="none" stroke={INK} strokeWidth={sw * 1.2} strokeLinejoin="round" />
      <line x1={0} y1={-h / 2} x2={0} y2={h * 0.02} stroke={INK} strokeWidth={sw} />
      <line x1={-w / 2 + sw} y1={h * 0.02} x2={w / 2 - sw} y2={h * 0.02} stroke={INK} strokeWidth={sw} />
      <rect x={-w * 0.06} y={-h * 0.34} width={w * 0.12} height={h * 0.16} rx={w * 0.06} fill="#3a3d42" />
      {rate ? (
        <g>
          <text x={0} y={h * 0.22} fontFamily={FONT} fontWeight={700} fontSize={big} fill="#fff" stroke={INK} strokeWidth={sw * 1.4} paintOrder="stroke" strokeLinejoin="round" textAnchor="middle" dominantBaseline="central">
            {rate}
          </text>
          <text x={0} y={h * 0.38} fontFamily={FONT} fontWeight={700} fontSize={w * 0.13} fill="#fff" textAnchor="middle" dominantBaseline="central">Hz</text>
        </g>
      ) : null}
      {crown ? (
        <path d={`M${-w * 0.28} ${-h / 2 - w * 0.08} L${-w * 0.28} ${-h / 2 - w * 0.34} L${-w * 0.14} ${-h / 2 - w * 0.2} L0 ${-h / 2 - w * 0.4} L${w * 0.14} ${-h / 2 - w * 0.2} L${w * 0.28} ${-h / 2 - w * 0.34} L${w * 0.28} ${-h / 2 - w * 0.08} Z`} fill={YELLOW} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      ) : null}
    </g>
  );
};

/**
 * A fast mouse swipe of about 60 ms, drawn as the positions the PC actually receives.
 * 125 Hz gives ~8 far-apart dots, 8000 Hz gives a solid line.
 */
export const Swipe: React.FC<{ t: number; hz: number; at?: number; w?: number; h?: number; dur?: number; color?: string }> = ({
  t, hz, at = 0, w = 700, h = 180, dur = 1.2, color = RED,
}) => {
  const n = Math.max(2, Math.round(hz * 0.06));
  const P = (u: number) => {
    const x = -w / 2 + u * w;
    const y = h / 2 - Math.sin(u * Math.PI * 0.9) * h - u * h * 0.1;
    return [x, y];
  };
  const shown = clamp01((t - at) / dur);
  const guide: string[] = [];
  for (let i = 0; i <= 40; i++) guide.push(P(i / 40).map((v) => v.toFixed(1)).join(" "));
  const r = n > 120 ? 5 : 9;
  const dots = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    if (u > shown) break;
    const [x, y] = P(u);
    dots.push(<circle key={i} cx={x} cy={y} r={r} fill={color} />);
  }
  return (
    <g>
      <path d={"M" + guide.join(" L")} stroke="#c7ccd3" strokeWidth={4} strokeDasharray="10 10" fill="none" strokeLinecap="round" />
      {dots}
    </g>
  );
};

/** Little "I'm here!" messages running down a cable from the mouse to a PC. */
export const MessageFlow: React.FC<{ t: number; x1: number; x2: number; y: number; at?: number; speed?: number; n?: number; color?: string }> = ({
  t, x1, x2, y, at = 0, speed = 0.8, n = 6, color = RED,
}) => {
  if (t < at) return null;
  const o = clamp01((t - at) / 0.3);
  return (
    <g opacity={o}>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: n }).map((_, i) => {
        const p = (t * speed + i / n) % 1;
        return <circle key={i} cx={x1 + p * (x2 - x1)} cy={y} r={9} fill={color} stroke={INK} strokeWidth={2} />;
      })}
    </g>
  );
};

/** Speech bubble. */
export const Bubble: React.FC<{ text: string; w?: number; size?: number; tail?: "left" | "right" }> = ({ text, w = 260, size = 36, tail = "left" }) => {
  const h = size * 2;
  const tx = tail === "left" ? -w * 0.25 : w * 0.25;
  return (
    <g>
      <path d={`M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${tx + 20} L${tx - 10} ${h / 2 + 30} L${tx - 4} ${h / 2} H${-w / 2} Z`} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <Txt x={0} y={2} size={size} weight={700}>{text}</Txt>
    </g>
  );
};

/** "1 message = X ms" line. */
export const MsLine: React.FC<{ hz: number }> = ({ hz }) => (
  <g>
    <Txt x={0} y={0} size={46}>1 message every</Txt>
    <Txt x={0} y={64} size={64} weight={700} color={RED}>{`${ms(hz)} ms`}</Txt>
  </g>
);

/** Battery, level 0..1. */
export const Battery: React.FC<{ level: number; s?: number }> = ({ level, s = 1 }) => {
  const c = level > 0.5 ? GREEN : level > 0.2 ? "#f0a01e" : RED;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-90} y={-45} width={180} height={90} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={90} y={-18} width={16} height={36} rx={4} fill={INK} />
      <rect x={-80} y={-35} width={160 * clamp01(level)} height={70} rx={8} fill={c} />
    </g>
  );
};

/** A processor chip, optionally sweating. */
export const Chip: React.FC<{ s?: number; sweat?: number; t?: number }> = ({ s = 1, sweat = 0, t = 0 }) => (
  <g transform={`scale(${s})`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <g key={i}>
        <line x1={-50 + i * 25} y1={-80} x2={-50 + i * 25} y2={-62} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={-50 + i * 25} y1={62} x2={-50 + i * 25} y2={80} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={-80} y1={-50 + i * 25} x2={-62} y2={-50 + i * 25} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={62} y1={-50 + i * 25} x2={80} y2={-50 + i * 25} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      </g>
    ))}
    <rect x={-62} y={-62} width={124} height={124} rx={10} fill="#3a3d42" stroke={INK} strokeWidth={5} />
    <Txt x={0} y={2} size={36} weight={700} color="#fff">CPU</Txt>
    {sweat > 0
      ? [-1, 1].map((sd) => {
          const p = (t * 1.2 + (sd > 0 ? 0.5 : 0)) % 1;
          return <path key={sd} d="M0 -12 C8 0 8 8 0 12 C-8 8 -8 0 0 -12 Z" fill="#7ec8f2" stroke={INK} strokeWidth={2} opacity={sweat * (1 - p)} transform={`translate(${sd * 90} ${-60 + p * 70})`} />;
        })
      : null}
  </g>
);

/** Strip of monitor frames with ~7 mouse messages under each one. */
export const FrameStrip: React.FC<{ t: number; at?: number; frames?: number; per?: number }> = ({ t, at = 0, frames = 5, per = 7 }) => {
  const fw = 170, gap = 20;
  const total = frames * fw + (frames - 1) * gap;
  return (
    <g>
      {Array.from({ length: frames }).map((_, i) => {
        const x = -total / 2 + i * (fw + gap);
        const a = at + i * 0.35;
        if (t < a) return null;
        const o = easeOut((t - a) / 0.25);
        return (
          <g key={i} opacity={o}>
            <rect x={x} y={-60} width={fw} height={110} rx={8} fill="#dfe8ff" stroke={INK} strokeWidth={4} />
            <circle cx={x + 30 + i * 28} cy={-5} r={14} fill={RED} />
            {Array.from({ length: per }).map((_, k) => (
              <circle key={k} cx={x + 14 + k * ((fw - 28) / (per - 1))} cy={80} r={8} fill={BLUE} opacity={t > a + 0.2 + k * 0.05 ? 1 : 0} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** "Should you buy/use ...?" card for this video. */
export const AskCard: React.FC<{ t: number; rate: Rate; verb?: string }> = ({ t, rate, verb = "buy" }) => (
  <g>
    <Pop t={t} at={0} x={640} y={400}>
      <Mouse rate={rate} w={190} />
    </Pop>
    <Pop t={t} at={0.15} x={640} y={130}>
      <Txt x={0} y={0} size={56} weight={700}>{`Should you ${verb}`}</Txt>
    </Pop>
    {[[-1, 0.45], [1, 0.6]].map(([side, at]) => (
      <Pop key={side} t={t} at={at} x={640 + side * 250} y={400}>
        <Txt x={0} y={0} size={150} weight={700} color={BLUE}>?</Txt>
      </Pop>
    ))}
  </g>
);
