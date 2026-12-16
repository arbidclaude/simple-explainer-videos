import React from "react";
import StickRT from "./stick/runtime.js";
import lib0 from "./stick/library.json";
import { FONT } from "./kit";

// Sticklore's whiteboard look, adjusted to the reference: pure white, Comic Neue lettering.
const lib: any = {
  ...lib0,
  styles: {
    ...(lib0 as any).styles,
    yt: {
      ...(lib0 as any).styles.whiteboard,
      bg: "#ffffff",
      ink: "#1d1f23",
      accent: "#c8102e",
      accent2: "#2a3fd0",
      stroke: 4.5,
      wobble: 1.4,
      boil: true,
      font: FONT,
      weight: 400,
      charW: 0.5,
    },
  },
};
// Heavier lines for thumbnails, which are seen small.
lib.styles.thumb = { ...lib.styles.yt, stroke: 9, wobble: 1.2, boil: false };
// The Doodle Specs mascot: the same figure wearing round glasses.
lib.styles.ds = { ...lib.styles.yt, specs: true };
lib.styles.thumbds = { ...lib.styles.thumb, specs: true };

export type StickScene = {
  actors?: any[];
  props?: any[];
  ground_y?: number;
};

/** Draws one Sticklore scene at time t (seconds into the beat). */
export const Stick: React.FC<{ scene: StickScene; t: number; dur: number; T: number; look?: string }> = ({ scene, t, dur, T, look = "yt" }) => {
  const sc = { duration: dur, ground: false, ground_y: 640, ...scene };
  const svg = StickRT.frame({ scenes: [sc] }, lib, look, 0, Math.min(t, dur), { T });
  return <g dangerouslySetInnerHTML={{ __html: svg }} />;
};
