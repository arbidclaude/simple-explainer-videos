import React from "react";
import { AbsoluteFill } from "remotion";
import StickRT from "./stick/runtime.js";
import { Stick } from "./Stick";
import { FONT, INK, RED, YELLOW } from "./kit";
import lib0 from "./stick/library.json";

// Doodle Specs: the stick figure from the videos, wearing doodle "specs" (glasses).

const BLUE_TINT = "#dfe8ff";

/** Small seeded wobble so hand-drawn shapes look the same on every render. */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const wobblyCircle = (x: number, y: number, r: number, seed: number, amt = 0.025, overshoot = 0.12) => {
  const rand = rng(seed);
  const p1 = rand() * 6.28, p2 = rand() * 6.28;
  const n = 120;
  const pts: string[] = [];
  for (let i = 0; i <= n * (1 + overshoot); i++) {
    const a = -1.9 + (i / n) * Math.PI * 2;
    // smooth, low-frequency wobble plus a slight outward drift on the overlap, like a marker loop
    const k = 1 + amt * (Math.sin(a * 2 + p1) * 0.6 + Math.sin(a * 3 + p2) * 0.4) + (i > n ? 0.015 * (i - n) / (n * overshoot || 1) : 0);
    pts.push(`${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`);
  }
  return "M" + pts.join(" L");
};

/** Round doodle glasses centred between the eyes. s = lens radius. */
const Specs: React.FC<{ x: number; y: number; s: number; w: number; facing?: number }> = ({ x, y, s, w, facing = 0 }) => {
  const gap = s * 0.42; // half the bridge
  const lx = x - gap - s, rx = x + gap + s;
  return (
    <g fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      {/* arms going back to the ears */}
      {facing >= 0 && <path d={`M${lx - s} ${y - s * 0.15} L${lx - s * 1.55} ${y - s * 0.35}`} />}
      {facing <= 0 && <path d={`M${rx + s} ${y - s * 0.15} L${rx + s * 1.55} ${y - s * 0.35}`} />}
      <path d={wobblyCircle(lx, y, s, 11, 0.02, 0.06)} fill={BLUE_TINT} />
      <path d={wobblyCircle(rx, y, s, 23, 0.02, 0.06)} fill={BLUE_TINT} />
      <path d={`M${lx + s} ${y - s * 0.1} Q${x} ${y - s * 0.55} ${rx - s} ${y - s * 0.1}`} />
      {/* lens glints */}
      <path d={`M${lx - s * 0.5} ${y - s * 0.25} Q${lx - s * 0.4} ${y - s * 0.55} ${lx - s * 0.1} ${y - s * 0.6}`} stroke="#fff" strokeWidth={w * 0.7} />
      <path d={`M${rx - s * 0.5} ${y - s * 0.25} Q${rx - s * 0.4} ${y - s * 0.55} ${rx - s * 0.1} ${y - s * 0.6}`} stroke="#fff" strokeWidth={w * 0.7} />
      {/* eyes behind the lenses */}
      <circle cx={lx + s * 0.12} cy={y + s * 0.08} r={w * 0.85} fill={INK} stroke="none" />
      <circle cx={rx + s * 0.12} cy={y + s * 0.08} r={w * 0.85} fill={INK} stroke="none" />
    </g>
  );
};

/** Profile picture: big head with specs, readable at 40 px and safe inside a circle crop. */
const Avatar: React.FC = () => {
  const cx = 400, cy = 372, r = 205, w = 22;
  return (
    <svg viewBox="0 0 800 800" width="100%" height="100%">
      <rect width={800} height={800} fill="#fff" />
      {/* yellow marker blob behind the head */}
      <path d={wobblyCircle(400, 400, 335, 7, 0.035, 0)} fill={YELLOW} />
      {/* shoulders and neck, so it reads as the stick guy */}
      <g fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${cx} ${cy + r} L${cx} ${cy + r + 70}`} />
        <path d={`M${cx - 190} ${800} Q${cx - 150} ${cy + r + 70} ${cx} ${cy + r + 70} Q${cx + 150} ${cy + r + 70} ${cx + 190} ${800}`} />
      </g>
      <path d={wobblyCircle(cx, cy, r, 3, 0.018, 0.08)} fill="#fff" stroke={INK} strokeWidth={w} strokeLinecap="round" />
      <Specs x={cx} y={cy - 18} s={74} w={17} />
      {/* raised eyebrows and a grin */}
      <g fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round">
        <path d={`M${cx - 165} ${cy - 118} Q${cx - 120} ${cy - 145} ${cx - 72} ${cy - 128}`} />
        <path d={`M${cx + 72} ${cy - 128} Q${cx + 120} ${cy - 145} ${cx + 165} ${cy - 118}`} />
        <path d={`M${cx - 78} ${cy + 88} Q${cx} ${cy + 150} ${cx + 78} ${cy + 88}`} />
      </g>
    </svg>
  );
};

const Wordmark: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <g fontFamily={FONT} fontWeight={700} fontSize={size}>
    <path d={`M${x - 6} ${y + size * 0.42} Q${x + size * 2.2} ${y + size * 0.3} ${x + size * 5.75} ${y + size * 0.4}`} stroke={YELLOW} strokeWidth={size * 0.32} fill="none" strokeLinecap="round" />
    <text x={x} y={y} fill={INK}>Doodle</text>
    <text x={x + size * 3.3} y={y} fill={RED}>Specs</text>
  </g>
);

/** Wide logo: full stick figure with specs pointing at the name. */
const Lockup: React.FC = () => {
  const fig = { ground_y: 560, actors: [{ x: 250, pose: "point", expression: "happy", scale: 1.75, face: "right" }] };
  return (
    <svg viewBox="0 0 1600 600" width="100%" height="100%">
      <rect width={1600} height={600} fill="#fff" />
      <Stick look="thumb" t={20} dur={20} T={0} scene={fig} />
      <HeadSpecs scene={fig} />
      <Wordmark x={470} y={330} size={170} />
    </svg>
  );
};

/** Draws specs on the rig's head, read from the SVG the rig produced. */
const HeadSpecs: React.FC<{ scene: any }> = ({ scene }) => {
  const svg = StickSvg(scene);
  const m = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/);
  if (!m) return null;
  const [hx, hy, hr] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // cover the rig's own face, then redraw the head with specs and a grin
  const fx = hx + hr * 0.12;
  return (
    <g>
      <circle cx={hx} cy={hy} r={hr + 6} fill="#fff" />
      <path d={wobblyCircle(hx, hy, hr, 5, 0.015, 0.08)} fill="#fff" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <Specs x={fx} y={hy - hr * 0.08} s={hr * 0.3} w={7} facing={1} />
      <path d={`M${fx - hr * 0.3} ${hy + hr * 0.4} Q${fx} ${hy + hr * 0.68} ${fx + hr * 0.3} ${hy + hr * 0.4}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

// Same call the Stick component makes, kept here so we can read the head circle.
const StickSvg = (scene: any): string => {
  const lib: any = { ...lib0, styles: { ...(lib0 as any).styles } };
  lib.styles.thumb = { ...(lib0 as any).styles.whiteboard, stroke: 9, wobble: 1.2, boil: false };
  return (StickRT as any).frame({ scenes: [{ duration: 20, ground: false, ground_y: 640, ...scene }] }, lib, "thumb", 0, 20, { T: 0 });
};

export const Logo: React.FC<{ variant: "avatar" | "lockup" }> = ({ variant }) => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>{variant === "avatar" ? <Avatar /> : <Lockup />}</AbsoluteFill>
);
