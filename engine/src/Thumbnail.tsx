import React from "react";
import { AbsoluteFill } from "remotion";
import { Stick } from "./Stick";
import { FONT, HzBadge, INK, MarkerCircle, RED, YELLOW } from "./kit";

const T = 20; // a moment after every pop-in and marker stroke has finished

const Big: React.FC<{ x: number; y: number; size: number; color?: string; children: React.ReactNode; rotate?: number }> = ({
  x, y, size, color = INK, children, rotate = 0,
}) => (
  <text
    x={x} y={y} fontFamily={FONT} fontWeight={700} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="middle"
    stroke="#fff" strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" transform={`rotate(${rotate} ${x} ${y})`}
  >
    {children}
  </text>
);

/** A: 60 Hz vs 1000 Hz, shocked figure in the middle. */
const VersusThumb: React.FC = () => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%">
    <rect width={1280} height={720} fill="#fff" />
    <g transform="translate(250 420) rotate(-6)"><HzBadge hz="60" w={250} /></g>
    <g transform="translate(985 415) rotate(4)"><HzBadge hz="1000" w={380} /></g>
    <MarkerCircle t={T} at={0} x={985} y={420} rx={255} ry={240} color={RED} seed="thumbA" />
    <Stick look="thumb" t={T} dur={T} T={0} scene={{ ground_y: 700, actors: [{ x: 560, pose: "surprised", expression: "surprised", scale: 1.45, face: "right" }] }} />
    <Big x={560} y={92} size={120}>WORTH IT?</Big>
  </svg>
);

/** B: every badge climbing like stairs, figure at the bottom looking up. */
const LadderThumb: React.FC = () => {
  const rates = ["60", "144", "240", "540", "1000"];
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <rect width={1280} height={720} fill="#fff" />
      {rates.map((hz, i) => {
        const w = 130 + i * 28;
        // each badge sits 12px right of the previous one, so none overlap
        const x = 330 + [0, 156, 340, 552, 792][i];
        const y = 600 - i * 88;
        return <g key={hz} transform={`translate(${x} ${y})`}><HzBadge hz={hz} w={w} /></g>;
      })}
      <Stick look="thumb" t={T} dur={T} T={0} scene={{ ground_y: 712, actors: [{ x: 150, pose: "point_up", expression: "surprised", scale: 1.25, face: "right" }] }} />
      <Big x={420} y={95} size={104}>EVERY Hz</Big>
      <Big x={420} y={205} size={78} color={RED} rotate={-3}>EXPLAINED</Big>
      <path d="M240 255 Q420 235 600 250" stroke={YELLOW} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} />
    </svg>
  );
};

export const Thumbnail: React.FC<{ variant: "versus" | "ladder" }> = ({ variant }) => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>{variant === "versus" ? <VersusThumb /> : <LadderThumb />}</AbsoluteFill>
);
