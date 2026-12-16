import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import beatsData from "./beats.json";
import { BEATS, Beat } from "./scenes";
import { Stick } from "./Stick";
import { FONT, INK, Sticker, Txt, clamp01, easeOut } from "./kit";

export const FPS = 30;
const LEAD = 0.4; // silence before the first line
const GAP = 0.35; // pause after each line
const CHAPTER = 1.4; // sticker transition between chapters
const TAIL = 1.2;

export type BeatData = { id: number; chapter: string; text: string; file: string; dur: number };

export type Slot = { kind: "beat"; beat: BeatData; start: number; len: number } | { kind: "chapter"; chapter: string; next: string[]; start: number; len: number };

/** Lays every line and chapter transition out on the timeline (in frames). */
export const timelineFor = (beats: BeatData[]) => {
  const slots: Slot[] = [];
  let t = LEAD;
  const chapters = Array.from(new Set(beats.map((b) => b.chapter)));
  beats.forEach((b, i) => {
    if (i > 0 && b.chapter !== beats[i - 1].chapter) {
      const ci = chapters.indexOf(b.chapter);
      slots.push({ kind: "chapter", chapter: b.chapter, next: chapters.slice(ci, ci + 3), start: Math.round(t * FPS), len: Math.round(CHAPTER * FPS) });
      t += CHAPTER;
    }
    const len = b.dur + GAP;
    slots.push({ kind: "beat", beat: b, start: Math.round(t * FPS), len: Math.round(len * FPS) });
    t += len;
  });
  const last = slots[slots.length - 1];
  last.len += Math.round(TAIL * FPS);
  return { slots, total: last.start + last.len };
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1280 720" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

const PinnedTitle: React.FC<{ text: string }> = ({ text }) => (
  <Txt x={640} y={52} size={46} color={INK}>
    {text}
  </Txt>
);

const BeatView: React.FC<{ beat: BeatData; len: number; scenes: Beat[]; look: string }> = ({ beat, len, scenes, look }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const d = len / FPS;
  const def = scenes[beat.id] ?? {};
  return (
    <Stage>
      {def.stick ? <Stick scene={def.stick(d)} t={t} dur={d} T={t} look={look} /> : null}
      {def.ov ? def.ov(t, d) : null}
      <PinnedTitle text={beat.chapter} />
    </Stage>
  );
};

/** Chapter change: the next few chapter names slide across as big outlined stickers. */
const ChapterView: React.FC<{ chapter: string; next: string[]; len: number }> = ({ next, len }) => {
  const frame = useCurrentFrame();
  const u = frame / len;
  const slide = easeOut(clamp01(u / 0.55));
  const settle = clamp01((u - 0.7) / 0.3);
  return (
    <Stage>
      <g transform={`translate(${(1 - slide) * 900 - settle * 0} 0)`} opacity={1 - settle}>
        {next.map((c, i) => (
          <g key={c} transform={`translate(${640 + i * 620} 360) rotate(${i % 2 ? 3 : -3})`}>
            <Sticker text={c.replace(" HZ", " Hz")} size={i === 0 ? 150 : 110} />
          </g>
        ))}
      </g>
      <g opacity={settle}>
        <text x={640} y={52} fontFamily={FONT} fontSize={46} textAnchor="middle" dominantBaseline="middle" fill={INK}>
          {next[0]}
        </text>
      </g>
    </Stage>
  );
};

/** One full explainer: every line with its scene, chapter stickers between chapters, music underneath. */
export const makeVideo = (beats: BeatData[], scenes: Beat[], look = "yt") => {
  const timeline = timelineFor(beats);
  const Comp: React.FC = () => (
    <AbsoluteFill style={{ backgroundColor: "#ffffff" }}>
      <Audio src={staticFile("music.wav")} volume={0.12} loop />
      {timeline.slots.map((s, i) =>
        s.kind === "beat" ? (
          <Sequence key={i} from={s.start} durationInFrames={s.len} name={`${s.beat.id} ${s.beat.text.slice(0, 30)}`}>
            <BeatView beat={s.beat} len={s.len} scenes={scenes} look={look} />
            <Audio src={staticFile(s.beat.file)} />
          </Sequence>
        ) : (
          <Sequence key={i} from={s.start} durationInFrames={s.len} name={`chapter ${s.chapter}`}>
            <ChapterView chapter={s.chapter} next={s.next} len={s.len} />
            <Audio src={staticFile("whoosh.wav")} volume={0.5} />
          </Sequence>
        ),
      )}
    </AbsoluteFill>
  );
  return { Comp, total: timeline.total, timeline };
};

const refresh = makeVideo(beatsData as BeatData[], BEATS);
export const RefreshRates = refresh.Comp;
export const buildTimeline = () => refresh.timeline;
