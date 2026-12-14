import React from "react";
import {
  BLUE, BuyCard, Cross, Draw, GPU, GREEN, HzBadge, INK, Label, MarkerCircle, Monitor, Pop, PriceTag, RED,
  SettingsPanel, Stopwatch, Tick, Txt, YELLOW, clamp01, easeOut,
} from "./kit";
import { StickScene } from "./Stick";

export type Beat = {
  stick?: (d: number) => StickScene;
  ov?: (t: number, d: number) => React.ReactNode;
};

// ---------- small helpers ----------
const fig = (x: number, pose = "stand", expression = "neutral", keys: any[] = [], o: any = {}) => ({
  x, pose, expression, keys, scale: 0.85, ...o,
});
const icon = (name: string, x: number, y: number, appear = 0, size = 90, color = "accent", label?: string) => ({
  type: "icon", name, x, y, appear, size, color, ...(label ? { label } : {}),
});

/** A ball crossing a screen; `fps` quantises the motion so low rates look steppy. */
const Ball: React.FC<{ t: number; w: number; h: number; fps?: number; trail?: number; r?: number; color?: string; speed?: number }> = ({
  t, w, h, fps, trail = 0, r = 18, color = RED, speed = 0.45,
}) => {
  const q = fps ? Math.floor(t * fps) / fps : t;
  const pos = (tt: number) => {
    const u = (tt * speed) % 1;
    return 30 + u * (w - 60);
  };
  const items = [];
  for (let i = trail; i >= 0; i--) {
    const tt = q - i * (fps ? 1 / fps : 0.06);
    items.push(<circle key={i} cx={pos(tt)} cy={h / 2} r={r} fill={color} opacity={i === 0 ? 1 : 0.18 + 0.12 * (trail - i)} />);
  }
  return <g>{items}</g>;
};

/** Little rectangles = still frames. */
const FrameCard: React.FC<{ ballX: number; w?: number }> = ({ ballX, w = 120 }) => (
  <g>
    <rect x={-w / 2} y={-w * 0.32} width={w} height={w * 0.64} fill="#fff" stroke={INK} strokeWidth={4} rx={4} />
    <circle cx={-w / 2 + 16 + ballX * (w - 32)} cy={0} r={11} fill={RED} />
  </g>
);

const Dots: React.FC<{ n: number; cols: number; w: number; h: number; t: number; at: number }> = ({ n, cols, w, h, t, at }) => {
  const rows = Math.ceil(n / cols);
  const shown = Math.floor(clamp01((t - at) / 1.2) * n);
  const cw = w / cols;
  const ch = h / rows;
  const r = Math.min(cw, ch) * 0.32;
  return (
    <g>
      {Array.from({ length: shown }).map((_, i) => (
        <rect key={i} x={(i % cols) * cw + cw / 2 - r} y={Math.floor(i / cols) * ch + ch / 2 - r} width={r * 2} height={r * 2} rx={1} fill={i % 2 ? "#2a3fd0" : "#5b6cf0"} />
      ))}
    </g>
  );
};

const Phone: React.FC<{ t: number; smooth?: boolean }> = ({ t, smooth = true }) => {
  const off = smooth ? (t * 60) % 40 : (Math.floor(t * 4) * 10) % 40;
  return (
    <g>
      <rect x={-70} y={-130} width={140} height={260} rx={22} fill={INK} />
      <rect x={-60} y={-112} width={120} height={224} rx={10} fill="#fff" />
      <clipPath id="phclip"><rect x={-60} y={-112} width={120} height={224} rx={10} /></clipPath>
      <g clipPath="url(#phclip)">
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={-48} y={-130 + i * 40 - off} width={i % 3 === 0 ? 96 : 70} height={14} rx={5} fill={i % 3 === 0 ? "#9fb3ff" : "#d6d9df"} />
        ))}
      </g>
      <rect x={-22} y={-106} width={44} height={8} rx={4} fill={INK} />
    </g>
  );
};

const Console: React.FC = () => (
  <g>
    <path d="M-40 -110 Q-10 -120 20 -110 L30 110 L-50 110 Z" fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M-12 -108 L-8 108" stroke={INK} strokeWidth={3} />
    <g transform="translate(110 70)">
      <path d="M-55 -15 Q-40 -35 0 -30 Q40 -35 55 -15 Q70 25 45 30 Q30 30 20 10 L-20 10 Q-30 30 -45 30 Q-70 25 -55 -15 Z" fill="#fff" stroke={INK} strokeWidth={4} />
      <circle cx={-28} cy={-10} r={7} fill={INK} />
      <circle cx={28} cy={-10} r={7} fill={INK} />
    </g>
  </g>
);

const Trophy: React.FC = () => (
  <g>
    <path d="M-45 -60 L45 -60 L38 0 Q0 35 -38 0 Z" fill={YELLOW} stroke={INK} strokeWidth={4} />
    <path d="M-45 -50 Q-80 -45 -55 -10" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M45 -50 Q80 -45 55 -10" fill="none" stroke={INK} strokeWidth={4} />
    <rect x={-10} y={18} width={20} height={30} fill={YELLOW} stroke={INK} strokeWidth={4} />
    <rect x={-40} y={46} width={80} height={18} fill={INK} />
  </g>
);

const Eye: React.FC = () => (
  <g>
    <path d="M-60 0 Q0 -45 60 0 Q0 45 -60 0 Z" fill="#fff" stroke={INK} strokeWidth={4} />
    <circle r={18} fill={BLUE} />
    <circle r={8} fill={INK} />
  </g>
);

const Router: React.FC = () => (
  <g>
    <rect x={-60} y={-15} width={120} height={40} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
    <line x1={-35} y1={-15} x2={-45} y2={-60} stroke={INK} strokeWidth={4} />
    <line x1={35} y1={-15} x2={45} y2={-60} stroke={INK} strokeWidth={4} />
    {[-30, -12, 6].map((x) => <circle key={x} cx={x} cy={5} r={5} fill={GREEN} />)}
  </g>
);

const Brain: React.FC = () => (
  <g>
    <path d="M-50 10 Q-65 -30 -30 -45 Q-10 -65 15 -50 Q50 -60 55 -20 Q70 10 40 30 Q20 45 -10 35 Q-45 40 -50 10 Z" fill="#ffc9d6" stroke={INK} strokeWidth={4} />
    <path d="M-25 -30 Q-5 -15 -20 5 M10 -40 Q0 -20 20 -5 M25 10 Q5 15 0 30" stroke={INK} strokeWidth={3} fill="none" />
  </g>
);

const FilmReel: React.FC = () => (
  <g>
    <circle r={55} fill="#fff" stroke={INK} strokeWidth={5} />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={0} cy={-30} r={12} fill={INK} transform={`rotate(${a})`} />
    ))}
    <circle r={8} fill={INK} />
  </g>
);

const Staircase: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const steps = [120, 70, 40, 22, 12, 6];
  let x = 0;
  let y = 0;
  let d = `M0 0`;
  steps.forEach((s) => {
    y -= s;
    d += ` L${x} ${y}`;
    x += 85;
    d += ` L${x} ${y}`;
  });
  return <Draw t={t} at={at} dur={1.2} d={d} color={INK} width={6} />;
};

const ms = (hz: number) => (1000 / hz).toFixed(1);

/** "1 frame = X ms" with a stopwatch, used in several chapters. */
const FrameTime = (hz: number, text?: string): Beat => ({
  stick: () => ({ actors: [fig(200, "point", "neutral")] }),
  ov: (t) => (
    <g>
      <Pop t={t} at={0.1} x={470} y={360}><Stopwatch t={t} r={85} speed={hz * 6} /></Pop>
      <Label t={t} at={0.5} x={840} y={330} text={text ?? "1 frame ="} size={52} />
      <Label t={t} at={0.9} x={840} y={410} text={`${ms(hz)} ms`} size={78} weight={700} color={RED} />
    </g>
  ),
});

/** "old ms -> new ms" comparison. */
const MsDrop = (a: number, b: number, extra?: string): Beat => ({
  ov: (t) => (
    <g>
      <Label t={t} at={0.2} x={380} y={340} text={`${ms(a)} ms`} size={80} weight={700} />
      <Draw t={t} at={0.8} d="M540 340 L720 340 M690 315 L722 340 L690 365" color={INK} width={6} />
      <Label t={t} at={1.2} x={900} y={340} text={`${ms(b)} ms`} size={80} weight={700} color={RED} />
      <Label t={t} at={0.25} x={380} y={430} text={`${a} Hz`} size={36} color="#6b7078" />
      <Label t={t} at={1.25} x={900} y={430} text={`${b} Hz`} size={36} color="#6b7078" />
      {extra ? <Label t={t} at={2.0} x={640} y={540} text={extra} size={48} weight={700} color={GREEN} /> : null}
    </g>
  ),
});

/** Chapter opener: badge + short label, with a figure. */
const Opener = (hz: string, label: string, side: React.ReactNode | null, figPose = "point", expr = "happy"): Beat => ({
  stick: () => ({ actors: [fig(200, figPose, expr, [], { face: "right" })] }),
  ov: (t) => (
    <g>
      <Pop t={t} at={0.05} x={520} y={330}><HzBadge hz={hz} w={240} /></Pop>
      <Label t={t} at={0.4} x={520} y={500} text={label} size={46} />
      {side}
    </g>
  ),
});

const Buy = (hz: string, badge = hz): Beat => ({ ov: (t) => <BuyCard t={t} hz={hz} badge={badge} /> });

/** Two-column verdict: good uses get ticks, bad ones get crosses. */
const Verdict = (yes: string[], no: string[], extra?: (t: number, d: number) => React.ReactNode, expr = "happy"): Beat => ({
  stick: () => ({ actors: [fig(170, "confident", expr)] }),
  ov: (t, d) => {
    const items = [...yes.map((s) => [s, true] as const), ...no.map((s) => [s, false] as const)];
    return (
      <g>
        {items.map(([s, ok], i) => {
          const at = 0.3 + (i * (d * 0.6)) / items.length;
          const y = 200 + i * 105;
          return (
            <g key={s}>
              <Label t={t} at={at} x={640} y={y} text={s} size={48} />
              {ok ? <Tick t={t} at={at + 0.3} x={950} y={y} s={1.1} /> : <Cross t={t} at={at + 0.3} x={950} y={y} w={60} color={RED} />}
            </g>
          );
        })}
        {extra ? extra(t, d) : null}
      </g>
    );
  },
});

// ---------- the beats, in script order ----------
export const BEATS: Beat[] = [
  // 0 Your monitor isn't actually showing you a moving picture.
  {
    stick: () => ({ actors: [fig(230, "think", "thinking")] }),
    ov: (t) => (
      <Pop t={t} at={0} x={760} y={330}>
        <Monitor w={440} h={250} id="b0"><Ball t={t} w={440} h={250} /></Monitor>
      </Pop>
    ),
  },
  // 1 still pictures, flipbook
  {
    ov: (t) => (
      <g>
        {[0.05, 0.28, 0.5, 0.72, 0.95].map((bx, i) => (
          <Pop key={i} t={t} at={0.2 + i * 0.35} x={210 + i * 215} y={280}><FrameCard ballX={bx} w={180} /></Pop>
        ))}
        <Label t={t} at={2.0} x={640} y={430} text="still pictures, one after another" size={42} />
        <Pop t={t} at={3.3} x={640} y={560}>
          <g>
            {[3, 2, 1, 0].map((k) => {
              const flip = k === 0 ? Math.abs(Math.sin(t * 6)) : 1;
              return <rect key={k} x={-80 + k * 6} y={-50 - k * 6} width={160 * flip} height={100} fill="#fff" stroke={INK} strokeWidth={4} />;
            })}
            <Txt x={190} y={0} size={40} weight={700} color={RED}>flipbook!</Txt>
          </g>
        </Pop>
      </g>
    ),
  },
  // 2 refresh rate, hertz
  {
    stick: () => ({ actors: [fig(220, "explain", "happy")] }),
    ov: (t) => (
      <g>
        <Label t={t} at={0.3} x={700} y={240} text="Refresh rate" size={64} weight={700} />
        <Label t={t} at={2.6} x={700} y={370} text="measured in Hz" size={56} color={RED} weight={700} />
        <Label t={t} at={3.6} x={700} y={470} text="(pictures per second)" size={40} />
        <MarkerCircle t={t} at={3.0} x={760} y={370} rx={60} ry={42} />
      </g>
    ),
  },
  // 3 60 vs 240
  {
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.1} x={360} y={300}>
          <Monitor w={380} h={220} id="b3a"><Dots n={60} cols={10} w={380} h={220} t={t} at={0.4} /></Monitor>
        </Pop>
        <Label t={t} at={0.3} x={360} y={470} text="60 Hz = 60 pictures" size={38} />
        <Pop t={t} at={d * 0.5} x={920} y={300}>
          <Monitor w={380} h={220} id="b3b"><Dots n={240} cols={20} w={380} h={220} t={t} at={d * 0.5 + 0.3} /></Monitor>
        </Pop>
        <Label t={t} at={d * 0.5 + 0.2} x={920} y={470} text="240 Hz = 240 pictures" size={38} color={RED} />
        <Label t={t} at={d * 0.5 + 0.5} x={640} y={570} text="every second" size={34} color="#6b7078" />
      </g>
    ),
  },
  // 4 GPU makes, monitor shows
  {
    ov: (t, d) => {
      const frames = [];
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.6 + i / 6) % 1);
        frames.push(<rect key={i} x={360 + u * 340} y={300 - 22} width={52} height={36} fill="#fff" stroke={INK} strokeWidth={3} rx={3} />);
      }
      return (
        <g>
          <Pop t={t} at={0.1} x={950} y={300}><Monitor w={320} h={190} id="b4"><Ball t={t} w={320} h={190} /></Monitor></Pop>
          <Label t={t} at={0.4} x={950} y={480} text="SHOWS pictures (Hz)" size={36} />
          <Pop t={t} at={d * 0.4} x={250} y={300}><GPU w={230} spin={t * 400} /></Pop>
          <Label t={t} at={d * 0.4 + 0.2} x={250} y={420} text="MAKES pictures (FPS)" size={36} color={RED} />
          {t > d * 0.55 ? <g opacity={clamp01((t - d * 0.55) * 3)}>{frames}<line x1={350} y1={322} x2={780} y2={322} stroke={INK} strokeWidth={4} /></g> : null}
        </g>
      );
    },
  },
  // 5 only 60 frames, can't show 240
  {
    stick: () => ({ actors: [fig(150, "shrug", "surprised", [{ at: 2.5, say: "Huh?" }], { scale: 0.75 })] }),
    ov: (t) => {
      const frames = [];
      for (let i = 0; i < 2; i++) {
        const u = ((t * 0.35 + i / 2) % 1);
        frames.push(<rect key={i} x={420 + u * 300} y={278} width={52} height={36} fill="#fff" stroke={INK} strokeWidth={3} rx={3} />);
      }
      return (
        <g>
          <Pop t={t} at={0} x={370} y={300}><GPU w={180} spin={t * 90} color="#5b5e63" /></Pop>
          <Label t={t} at={0.3} x={370} y={400} text="60 FPS" size={44} weight={700} color={RED} />
          {frames}
          <line x1={420} y1={322} x2={780} y2={322} stroke={INK} strokeWidth={4} />
          <Pop t={t} at={0} x={980} y={300}>
            <Monitor w={320} h={190} id="b5">
              {[0, 1, 2, 3].map((k) => <rect key={k} x={30 + k * 72} y={60} width={50} height={70} fill="none" stroke="#c2c6cc" strokeWidth={3} strokeDasharray="8 6" />)}
            </Monitor>
          </Pop>
          <Label t={t} at={0.5} x={980} y={480} text="240 Hz" size={44} weight={700} />
          <Label t={t} at={2.4} x={980} y={150} text="???" size={70} weight={700} color={BLUE} />
        </g>
      );
    },
  },
  // 6 never changed it in the settings
  {
    stick: (d) => ({ actors: [fig(200, "cheer", "happy", [{ at: d * 0.55, pose: "sad", expression: "sad" }])] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.1} x={560} y={300} out={d * 0.5}>
          <g>
            <Monitor w={340} h={200} id="b6"><Ball t={t} w={340} h={200} /></Monitor>
            <Txt x={0} y={-150} size={40} weight={700} color={GREEN}>NEW!</Txt>
          </g>
        </Pop>
        <Pop t={t} at={d * 0.52} x={790} y={320}><SettingsPanel value="60 Hz" /></Pop>
        <MarkerCircle t={t} at={d * 0.62} x={918} y={351} rx={115} ry={40} />
        <Label t={t} at={d * 0.7} x={790} y={500} text="still 60 Hz..." size={44} color={RED} weight={700} />
      </g>
    ),
  },
  // 7 let's go through every refresh rate
  {
    stick: () => ({ actors: [fig(130, "point", "happy", [], { scale: 0.7 })] }),
    ov: (t, d) => {
      const list = ["60", "75", "120", "144", "165", "240", "360", "540", "1000"];
      return (
        <g>
          {list.map((hz, i) => (
            <Pop key={hz} t={t} at={0.3 + i * (d * 0.75 / list.length)} x={300 + (i % 5) * 200} y={i < 5 ? 230 : 470}>
              <HzBadge hz={hz} w={150} />
            </Pop>
          ))}
        </g>
      );
    },
  },

  // ===== 60 HZ =====
  // 8
  Opener("60", "The default", null, "point", "neutral"),
  // 9
  {
    stick: () => ({ actors: [fig(180, "explain", "neutral")] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.1} x={480} y={360}><Stopwatch t={t} r={85} speed={360} /></Pop>
        <Label t={t} at={0.5} x={860} y={320} text="1 picture on screen for" size={44} />
        <Label t={t} at={1.2} x={860} y={410} text="16.7 ms" size={86} weight={700} color={RED} />
      </g>
    ),
  },
  // 10 browsing fine, movies 24
  {
    stick: (d) => ({
      actors: [fig(160, "confident", "happy")],
      props: [icon("globe", 380, 260, 0.3, 100, "accent2", "Browsing"), icon("envelope", 610, 260, 1.4, 100, "accent2", "Emails")],
    }),
    ov: (t, d) => (
      <g>
        <Tick t={t} at={0.9} x={420} y={190} />
        <Tick t={t} at={1.9} x={650} y={190} />
        <Pop t={t} at={0.9} x={840} y={260}>
          <g><rect x={-60} y={-42} width={120} height={84} rx={20} fill={RED} /><path d="M-15 -22 L25 0 L-15 22 Z" fill="#fff" /></g>
        </Pop>
        <Label t={t} at={1.0} x={840} y={340} text="Videos" size={30} />
        <Tick t={t} at={1.3} x={890} y={195} />
        <Pop t={t} at={d * 0.6} x={1060} y={480}><FilmReel /></Pop>
        <Label t={t} at={d * 0.65} x={1060} y={580} text="Movies: 24 fps" size={36} color={RED} weight={700} />
      </g>
    ),
  },
  // 11 choppy & blurry
  {
    stick: (d) => ({ actors: [fig(180, "stand", "neutral", [{ at: d * 0.5, pose: "surprised", expression: "surprised" }])] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0} x={720} y={300}>
          <Monitor w={460} h={260} id="b11"><Ball t={t} w={460} h={260} fps={8} trail={4} r={22} speed={0.6} /></Monitor>
        </Pop>
        <Label t={t} at={d * 0.55} x={720} y={510} text="choppy + blurry" size={50} weight={700} color={RED} />
      </g>
    ),
  },
  // 12
  Buy("60"),
  // 13
  Verdict(["Work & school", "Watching videos"], ["Gaming"], (t, d) => <Label t={t} at={d * 0.75} x={640} y={560} text="faster monitors are cheap now" size={34} color="#6b7078" />),

  // ===== 75 HZ =====
  // 14
  Opener("75", "Budget bump", null, "point", "neutral"),
  // 15
  MsDrop(60, 75, "+25%"),
  // 16 most can't tell
  {
    stick: (d) => ({ actors: [fig(640, "shrug", "thinking", [{ at: d * 0.5, say: "Same?" }], { scale: 0.8 })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.1} x={280} y={280}><Monitor w={300} h={180} id="b16a"><Ball t={t} w={300} h={180} fps={10} /></Monitor></Pop>
        <Label t={t} at={0.3} x={280} y={440} text="60 Hz" size={40} />
        <Pop t={t} at={0.4} x={1000} y={280}><Monitor w={300} h={180} id="b16b"><Ball t={t} w={300} h={180} fps={12} /></Monitor></Pop>
        <Label t={t} at={0.6} x={1000} y={440} text="75 Hz" size={40} />
      </g>
    ),
  },
  // 17
  Buy("75"),
  // 18 free bonus
  {
    stick: () => ({ actors: [fig(160, "confident", "happy")] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.2} x={430} y={300}><PriceTag text="$$" /></Pop>
        <Label t={t} at={0.3} x={430} y={390} text="60 Hz" size={36} />
        <Label t={t} at={0.7} x={640} y={300} text="=" size={90} weight={700} />
        <Pop t={t} at={0.9} x={850} y={300}><PriceTag text="$$" /></Pop>
        <Label t={t} at={1.0} x={850} y={390} text="75 Hz" size={36} />
        <Label t={t} at={d * 0.45} x={640} y={520} text="free bonus!" size={56} weight={700} color={GREEN} />
      </g>
    ),
  },

  // ===== 120 HZ =====
  // 19
  Opener("120", "Smooth", null, "cheer", "happy"),
  // 20 double 60, butter
  {
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={330} y={240} text="16.7 ms" size={64} weight={700} />
        <Draw t={t} at={0.7} d="M300 290 L300 380 M276 352 L300 384 L324 352" color={INK} width={6} />
        <Label t={t} at={1.0} x={330} y={440} text="8.3 ms" size={78} weight={700} color={RED} />
        <Pop t={t} at={d * 0.55} x={760} y={340}><Phone t={t} /></Pop>
        <Pop t={t} at={d * 0.7} x={1010} y={400}>
          <g transform="rotate(-10)">
            <rect x={-70} y={-30} width={140} height={60} rx={10} fill="#ffe680" stroke={INK} strokeWidth={4} />
            <Txt x={0} y={2} size={30} weight={700}>butter</Txt>
          </g>
        </Pop>
      </g>
    ),
  },
  // 21 phones, consoles
  {
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.2} x={330} y={320}><Phone t={t} /></Pop>
        <Label t={t} at={0.6} x={330} y={500} text="Flagship phones" size={38} />
        <Pop t={t} at={d * 0.5} x={860} y={320}><Console /></Pop>
        <Label t={t} at={d * 0.55} x={880} y={500} text="PS5 / Xbox Series X" size={38} />
        <Label t={t} at={d * 0.65} x={880} y={560} text="up to 120 fps" size={40} weight={700} color={RED} />
      </g>
    ),
  },
  // 22 100Hz cheaper cousin
  {
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.1} x={420} y={320}><HzBadge hz="120" w={230} /></Pop>
        <Pop t={t} at={d * 0.25} x={860} y={350}><HzBadge hz="100" w={170} /></Pop>
        <Label t={t} at={d * 0.55} x={860} y={500} text="the cheaper cousin" size={40} />
        <Draw t={t} at={d * 0.5} d="M745 300 Q640 230 560 280" color={INK} width={4} />
      </g>
    ),
  },
  // 23 back to 60 feels laggy
  {
    stick: (d) => ({ actors: [fig(220, "stand", "neutral", [{ at: d * 0.45, pose: "sad", expression: "sad", say: "Ew. Laggy." }])] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0} x={800} y={300}><Monitor w={400} h={230} id="b23"><Ball t={t} w={400} h={230} fps={7} /></Monitor></Pop>
        <Label t={t} at={0.3} x={800} y={480} text="back to 60 Hz" size={42} />
      </g>
    ),
  },
  // 24
  Buy("120"),
  // 25
  Verdict(["Console gaming", "Smooth everyday screen"], [], (t, d) => (
    <g>
      <Label t={t} at={d * 0.6} x={640} y={470} text="BIGGEST JUMP" size={64} weight={700} color={RED} />
      <MarkerCircle t={t} at={d * 0.68} x={640} y={470} rx={260} ry={58} />
    </g>
  )),

  // ===== 144 HZ =====
  // 26
  Opener("144", "Gaming standard", null, "point", "happy"),
  // 27 6 x 24
  {
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={640} y={200} text="Why 144 and not 150?" size={52} />
        {[["144", "#6ff0f0"], ["=", ""], ["6", YELLOW], ["×", ""], ["24", "#ff6b6b"]].map(([s, c], i) => (
          <Pop key={i} t={t} at={d * 0.35 + i * 0.25} x={330 + i * 155} y={360}>
            <g>
              {c ? <rect x={-70} y={-50} width={140} height={100} fill={c} stroke={INK} strokeWidth={3} /> : null}
              <Txt x={0} y={4} size={70} weight={700}>{s}</Txt>
            </g>
          </Pop>
        ))}
        <Label t={t} at={d * 0.65} x={950} y={470} text="movie frame rate" size={32} />
        <Draw t={t} at={d * 0.68} d="M950 445 Q960 425 950 415" color={INK} width={4} />
        <Label t={t} at={d * 0.5} x={640} y={570} text="(one popular theory)" size={34} color="#6b7078" />
      </g>
    ),
  },
  // 28 6.9ms, teleport vs glide
  {
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.1} x={640} y={130} text="1 frame = 6.9 ms" size={46} weight={700} color={RED} />
        <Pop t={t} at={d * 0.35} x={330} y={330}><Monitor w={360} h={210} id="b28a"><Ball t={t} w={360} h={210} fps={5} color={INK} r={20} /></Monitor></Pop>
        <Label t={t} at={d * 0.4} x={330} y={500} text="60 Hz: teleporting" size={36} />
        <Pop t={t} at={d * 0.6} x={950} y={330}><Monitor w={360} h={210} id="b28b"><Ball t={t} w={360} h={210} color={INK} r={20} /></Monitor></Pop>
        <Label t={t} at={d * 0.65} x={950} y={500} text="144 Hz: smooth" size={36} color={GREEN} weight={700} />
      </g>
    ),
  },
  // 29 need a real GPU
  {
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.2} x={400} y={300}><GPU w={280} spin={t * 500} /></Pop>
        <Label t={t} at={d * 0.45} x={400} y={430} text="~144 FPS" size={56} weight={700} color={RED} />
        <Pop t={t} at={d * 0.6} x={900} y={300}><GPU w={180} spin={t * 60} color="#77797d" /></Pop>
        <Label t={t} at={d * 0.62} x={900} y={400} text="old GPU" size={34} />
        <Cross t={t} at={d * 0.7} x={900} y={310} w={220} h={130} color={BLUE} />
      </g>
    ),
  },
  // 30
  Buy("144"),
  // 31
  {
    stick: () => ({ actors: [fig(170, "confident", "happy")] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={d * 0.3} x={460} y={240}><PriceTag text="cheap" w={180} /></Pop>
        <Pop t={t} at={d * 0.45} x={820} y={240}><GPU w={200} spin={t * 300} /></Pop>
        <Tick t={t} at={d * 0.5} x={950} y={200} />
        <Label t={t} at={d * 0.7} x={640} y={470} text="Best value" size={70} weight={700} />
        <MarkerCircle t={t} at={d * 0.75} x={640} y={470} rx={210} ry={60} />
      </g>
    ),
  },

  // ===== 165 & 180 HZ =====
  // 32
  {
    stick: () => ({ actors: [fig(170, "point", "happy")] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.1} x={520} y={320}><HzBadge hz="165" w={220} /></Pop>
        <Pop t={t} at={0.5} x={860} y={320}><HzBadge hz="180" w={220} /></Pop>
      </g>
    ),
  },
  // 33 pushed faster, same price
  {
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.1} x={500} y={300}>
          <g>
            <Monitor w={320} h={190} id="b33"><Ball t={t} w={320} h={190} speed={0.9} /></Monitor>
            {[0, 1, 2].map((k) => (
              <line key={k} x1={-260 - k * 10} y1={-60 + k * 50} x2={-190} y2={-60 + k * 50} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 8 + k))} />
            ))}
          </g>
        </Pop>
        <Label t={t} at={0.4} x={500} y={480} text="144 Hz panel, pushed harder" size={36} />
        <Pop t={t} at={d * 0.6} x={980} y={300}><PriceTag text="same $" w={190} /></Pop>
      </g>
    ),
  },
  // 34 6ms, 1440p sweet spot
  {
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={640} y={180} text="≈ 6 ms per frame" size={56} weight={700} />
        <Label t={t} at={d * 0.35} x={640} y={350} text="1440p + 165 Hz" size={72} weight={700} color={BLUE} />
        <Label t={t} at={d * 0.7} x={640} y={460} text="= the sweet spot" size={56} weight={700} color={GREEN} />
        <MarkerCircle t={t} at={d * 0.75} x={640} y={400} rx={330} ry={120} />
      </g>
    ),
  },
  // 35 barely
  {
    stick: (d) => ({ actors: [fig(640, "think", "thinking", [{ at: d * 0.35, say: "Barely..." }], { scale: 0.8 })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.1} x={280} y={280}><Monitor w={300} h={180} id="b35a"><Ball t={t} w={300} h={180} /></Monitor></Pop>
        <Label t={t} at={0.3} x={280} y={440} text="144 Hz" size={40} />
        <Pop t={t} at={0.4} x={1000} y={280}><Monitor w={300} h={180} id="b35b"><Ball t={t} w={300} h={180} /></Monitor></Pop>
        <Label t={t} at={0.6} x={1000} y={440} text="165 Hz" size={40} />
      </g>
    ),
  },
  // 36
  Buy("165 / 180", "165"),
  // 37 store shelf
  {
    ov: (t, d) => {
      const push = easeOut((t - d * 0.45) / 1.2);
      const box = (label: string, x: number, at: number, o = 1) => (
        <Pop t={t} at={at} x={x} y={330}>
          <g opacity={o}>
            <rect x={-95} y={-110} width={190} height={220} fill="#fff" stroke={INK} strokeWidth={4} />
            <rect x={-70} y={-80} width={140} height={90} fill={INK} />
            <Txt x={0} y={60} size={40} weight={700}>{label}</Txt>
          </g>
        </Pop>
      );
      return (
        <g>
          <line x1={140} y1={442} x2={1140} y2={442} stroke={INK} strokeWidth={8} />
          <g transform={`translate(${-push * 260} ${push * 60}) rotate(${-push * 25} 300 330)`}>{box("144 Hz", 300, 0.1, 1 - push * 0.6)}</g>
          {box("165 Hz", 640 - (1 - clamp01((t - d * 0.4) / 1)) * 0, 0.4)}
          {box("180 Hz", 950, 0.7)}
          <Label t={t} at={d * 0.6} x={640} y={560} text="mostly replaced 144" size={40} />
        </g>
      );
    },
  },

  // ===== 240 HZ =====
  // 38
  Opener("240", "Esports", <g transform="translate(900 330)"><Trophy /></g>, "cheer", "happy"),
  // 39 4.2ms, instant
  {
    stick: () => ({ actors: [fig(180, "point", "happy")] }),
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={700} y={160} text="1 frame = 4.2 ms" size={54} weight={700} color={RED} />
        <Pop t={t} at={d * 0.35} x={720} y={380}>
          <g>
            <circle r={90} fill="none" stroke={INK} strokeWidth={6} />
            <circle r={45} fill="none" stroke={INK} strokeWidth={4} />
            <line x1={-120} y1={0} x2={120} y2={0} stroke={INK} strokeWidth={4} />
            <line x1={0} y1={-120} x2={0} y2={120} stroke={INK} strokeWidth={4} />
            <circle r={10} fill={RED} />
          </g>
        </Pop>
        <Label t={t} at={d * 0.6} x={1000} y={380} text="instant!" size={56} weight={700} color={GREEN} />
      </g>
    ),
  },
  // 40 OLED
  {
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.1} x={620} y={300}>
          <Monitor w={520} h={290} dark id="b40">
            <circle cx={260 + Math.sin(t * 2) * 150} cy={145} r={40} fill="#ff5a3c" />
            <circle cx={260 + Math.sin(t * 2 + 2) * 150} cy={145} r={24} fill="#3cc8ff" />
          </Monitor>
        </Pop>
        <Label t={t} at={0.4} x={620} y={520} text="OLED + 240 Hz" size={48} weight={700} />
        {[[300, 150], [960, 180], [930, 420]].map(([x, y], i) => (
          <Pop key={i} t={t} at={d * 0.6 + i * 0.2} x={x} y={y}>
            <path d="M0 -24 L7 -7 L24 0 L7 7 L0 24 L-7 7 L-24 0 L-7 -7 Z" fill={YELLOW} stroke={INK} strokeWidth={2} />
          </Pop>
        ))}
      </g>
    ),
  },
  // 41 the catch: esports easy, big games hard
  {
    stick: () => ({ props: [icon("fire", 1080, 430, 7.5, 80, "accent")] }),
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={640} y={140} text="need 240 FPS" size={52} weight={700} color={RED} />
        <Label t={t} at={d * 0.4} x={400} y={290} text="Esports game: 240 fps" size={42} />
        <Tick t={t} at={d * 0.45} x={720} y={290} />
        <Label t={t} at={d * 0.62} x={400} y={430} text="Huge open world: 70 fps" size={42} />
        <Cross t={t} at={d * 0.67} x={750} y={430} w={55} color={RED} />
        <Pop t={t} at={d * 0.68} x={960} y={430}><GPU w={170} spin={t * 900} /></Pop>
      </g>
    ),
  },
  // 42
  Buy("240"),
  // 43
  Verdict(["Competitive shooters"], ["Big story games"]),

  // ===== 360 HZ =====
  // 44
  Opener("360", "Pro level", null, "point", "neutral"),
  // 45
  FrameTime(360),
  // 46 diminishing returns bars
  {
    stick: (d) => ({
      props: [
        { type: "bar", x: 420, y: 560, h: 8.3 * 34, w: 140, label: "60 → 120 Hz", value: "-8.3 ms", appear: d * 0.25, color: "accent2" },
        { type: "bar", x: 860, y: 560, h: 1.4 * 34, w: 140, label: "240 → 360 Hz", value: "-1.4 ms", appear: d * 0.55, color: "accent" },
      ],
    }),
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={640} y={130} text="time saved per frame" size={44} />
        <MarkerCircle t={t} at={d * 0.75} x={860} y={500} rx={130} ry={70} />
      </g>
    ),
  },
  // 47 staircase
  {
    stick: (d) => ({ actors: [fig(200, "think", "thinking")] }),
    ov: (t, d) => (
      <g>
        <g transform="translate(470 560)"><Staircase t={t} at={0.2} /></g>
        <Label t={t} at={d * 0.5} x={760} y={170} text="Diminishing returns" size={56} weight={700} color={RED} />
      </g>
    ),
  },
  // 48
  Buy("360"),
  // 49
  {
    stick: () => ({ actors: [fig(170, "stand", "neutral")] }),
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.3} x={620} y={230} text="Serious competitive player" size={44} />
        <Tick t={t} at={0.7} x={980} y={230} />
        <Label t={t} at={d * 0.45} x={620} y={400} text="Everyone else" size={44} />
        <Pop t={t} at={d * 0.5} x={880} y={400}><g transform="scale(0.8)"><PriceTag text="$$$" /></g></Pop>
        <Cross t={t} at={d * 0.6} x={980} y={400} w={60} color={RED} />
      </g>
    ),
  },

  // ===== 500 – 600 HZ =====
  // 50
  {
    stick: (d) => ({ actors: [fig(170, "stand", "neutral", [{ at: d * 0.6, pose: "surprised", expression: "surprised" }])] }),
    ov: (t, d) => (
      <g>
        {["500", "540", "600"].map((hz, i) => (
          <Pop key={hz} t={t} at={d * 0.2 + i * d * 0.17} x={500 + i * 230} y={330}><HzBadge hz={hz} w={200} /></Pop>
        ))}
        <Label t={t} at={d * 0.75} x={730} y={530} text="real, and on sale" size={40} />
      </g>
    ),
  },
  // 51
  FrameTime(540, "1 frame <"),
  // 52 settings low + counter
  {
    stick: (d) => ({ props: [{ type: "counter", x: 960, y: 330, from: 90, to: 540, dur: 2.5, start: d * 0.45, suffix: " FPS", size: 80, color: "accent" }] }),
    ov: (t) => (
      <Pop t={t} at={0.1} x={420} y={340}>
        <SettingsPanel title="Graphics" value="LOW" rows={[["Shadows", "LOW"], ["Textures", "LOW"], ["Effects", "LOW"]]} w={500} />
      </Pop>
    ),
  },
  // 53 tournament
  {
    stick: () => ({ actors: [fig(300, "cheer", "happy", [], { scale: 0.75 }), fig(980, "sad", "sad", [], { scale: 0.75, face: "left", color: "accent2" })] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.3} x={640} y={380}><Trophy /></Pop>
        <Label t={t} at={d * 0.6} x={640} y={180} text="1 round = $$$" size={56} weight={700} color={GREEN} />
      </g>
    ),
  },
  // 54
  Buy("500 / 600", "540"),
  // 55 overkill stamp
  {
    stick: () => ({ actors: [fig(200, "shrug", "neutral")] }),
    ov: (t, d) => {
      const at = d * 0.55;
      if (t < at) return <Label t={t} at={0.2} x={700} y={300} text="Competing at a high level?" size={44} />;
      const u = clamp01((t - at) / 0.18);
      return (
        <g>
          <Label t={t} at={0.2} x={700} y={300} text="Competing at a high level?" size={44} />
          <g transform={`translate(720 450) rotate(-10) scale(${2 - u})`} opacity={u}>
            <rect x={-250} y={-60} width={500} height={120} rx={10} fill="none" stroke={RED} strokeWidth={10} />
            <Txt x={0} y={6} size={96} weight={700} color={RED}>OVERKILL</Txt>
          </g>
        </g>
      );
    },
  },

  // ===== 1000 HZ =====
  // 56
  {
    stick: (d) => ({ actors: [fig(200, "surprised", "surprised", [{ at: 0.6, say: "what." }])] }),
    ov: (t, d) => (
      <g>
        <Pop t={t} at={0.1} x={680} y={320}><HzBadge hz="1000" w={290} /></Pop>
        <Label t={t} at={d * 0.6} x={680} y={530} text="LG UltraGear" size={44} />
      </g>
    ),
  },
  // 57
  FrameTime(1000),
  // 58 1080p + 1000 fps
  {
    ov: (t, d) => {
      const boom = t > d * 0.6;
      return (
        <g>
          <Label t={t} at={0.2} x={330} y={240} text="1080p" size={80} weight={700} />
          <Label t={t} at={0.5} x={330} y={330} text="only" size={36} color="#6b7078" />
          {!boom ? (
            <Pop t={t} at={d * 0.3} x={860} y={320}><GPU w={260} spin={t * 1500} /></Pop>
          ) : (
            <g>
              {Array.from({ length: 18 }).map((_, i) => {
                const a = (i / 18) * Math.PI * 2;
                const r = 40 + (t - d * 0.6) * 420;
                return <rect key={i} x={860 + Math.cos(a) * r} y={320 + Math.sin(a) * r} width={16} height={10} fill={[RED, YELLOW, BLUE, GREEN][i % 4]} transform={`rotate(${i * 40} ${860 + Math.cos(a) * r} ${320 + Math.sin(a) * r})`} />;
              })}
              <Txt x={860} y={320} size={70} weight={700} color={RED}>BOOM</Txt>
            </g>
          )}
          <Label t={t} at={d * 0.4} x={860} y={500} text="1000 FPS needed" size={44} weight={700} color={RED} />
        </g>
      );
    },
  },
  // 59 faster than eyes, reaction, internet
  {
    ov: (t, d) => (
      <g>
        {([[<Eye />, "your eyes"], [<Brain />, "your reactions"], [<Router />, "your internet"]] as const).map(([el, s], i) => {
          const at = d * 0.3 + i * d * 0.18;
          const x = 300 + i * 340;
          return (
            <g key={s}>
              <Pop t={t} at={at} x={x} y={320}>{el}</Pop>
              <Label t={t} at={at + 0.1} x={x} y={440} text={s} size={38} />
              <Cross t={t} at={at + 0.4} x={x} y={320} w={150} h={120} color={RED} />
            </g>
          );
        })}
      </g>
    ),
  },
  // 60
  Buy("1000"),
  // 61 flex
  {
    stick: (d) => ({ actors: [fig(450, "stand", "neutral", [{ at: d * 0.55, pose: "confident", expression: "happy", say: "*flex*" }])] }),
    ov: (t, d) => (
      <g>
        <Label t={t} at={0.2} x={640} y={140} text="No." size={90} weight={700} color={RED} />
        <Pop t={t} at={d * 0.45} x={880} y={420}><Monitor w={260} h={150} id="b61"><Ball t={t} w={260} h={150} /></Monitor></Pop>
        <Label t={t} at={d * 0.5} x={880} y={570} text="fastest on the planet" size={32} />
      </g>
    ),
  },

  // ===== OUTRO =====
  // 62 summary ladder
  {
    ov: (t, d) => {
      const rows: [string, string, number][] = [
        ["60", "Work / school", 0.12],
        ["120", "Console / everyday", 0.28],
        ["144", "PC gaming (144–180)", 0.45],
        ["240", "Competitive shooters", 0.6],
        ["540", "Pros & show-offs", 0.75],
      ];
      return (
        <g>
          {rows.map(([hz, s, f], i) => {
            const y = 150 + i * 100;
            return (
              <g key={hz}>
                <Pop t={t} at={d * f} x={330} y={y}><HzBadge hz={hz} w={84} /></Pop>
                <Label t={t} at={d * f + 0.2} x={640} y={y} text={s} size={42} weight={i === 2 ? 700 : 400} color={i === 2 ? RED : INK} />
              </g>
            );
          })}
          <MarkerCircle t={t} at={d * 0.88} x={640} y={350} rx={300} ry={52} />
          <Label t={t} at={d * 0.9} x={1060} y={350} text="best for most!" size={34} color={GREEN} weight={700} />
        </g>
      );
    },
  },
  // 63 turn it on
  {
    ov: (t, d) => {
      const clicked = t > d * 0.55;
      const cx = 640 + 140 + (1 - easeOut((t - d * 0.2) / 1)) * 220;
      const cy = 380 + (1 - easeOut((t - d * 0.2) / 1)) * 160;
      return (
        <g>
          <Pop t={t} at={0} x={640} y={350}><SettingsPanel value={clicked ? "144 Hz" : "60 Hz"} /></Pop>
          <g transform={`translate(${cx} ${cy})`}>
            <path d="M0 0 L0 44 L11 33 L20 52 L28 48 L19 30 L34 30 Z" fill="#fff" stroke={INK} strokeWidth={3} />
          </g>
          {clicked ? <Label t={t} at={d * 0.55} x={880} y={300} text="*click*" size={34} /> : null}
          {clicked ? <Tick t={t} at={d * 0.6} x={940} y={380} /> : null}
        </g>
      );
    },
  },
  // 64 watch this..
  {
    stick: () => ({ actors: [fig(620, "point_up", "happy", [], { scale: 1.1 })] }),
    ov: (t, d) => (
      <g>
        <Label t={t} at={d * 0.55} x={560} y={200} text="watch this.." size={36} />
        <Pop t={t} at={d * 0.3} x={900} y={260}><GPU w={200} spin={t * 200} /></Pop>
        <Label t={t} at={d * 0.4} x={900} y={360} text="?" size={80} weight={700} color={BLUE} />
      </g>
    ),
  },
];
