import React from "react";
import { BLUE, Cross, GREEN, INK, Label, MarkerCircle, Pop, RED, SettingsPanel, Stopwatch, Tick, Txt, YELLOW, clamp01 } from "../kit";
import type { Beat } from "../scenes";
import { FlowArrow, Tower } from "../psu/kit";
import { AskCard, Battery, Bubble, Chip, FrameStrip, MessageFlow, Mouse, MsLine, RATES, RATE_COLOR, Rate, Swipe } from "./kit";

// ---------- helpers ----------
const fig = (x: number, pose = "stand", expression = "neutral", o: any = {}) => ({ x, pose, expression, keys: [], scale: 1, ...o });
const icon = (name: string, x: number, y: number, appear = 0, size = 90, color = "accent", label?: string) => ({
  type: "icon", name, x, y, appear, size, color, ...(label ? { label } : {}),
});

/** Rate mouse with a pointing figure and a label. */
const Opener = (rate: Rate, label: string, labelAt = 0.5, crown = false): Beat => ({
  stick: () => ({ actors: [fig(220, "point", "happy", { face: "right" })] }),
  ov: (t) => (
    <g>
      <Pop t={t} at={0.05} x={640} y={390}><Mouse rate={rate} w={210} crown={crown} /></Pop>
      <Label t={t} at={labelAt} x={640} y={610} text={label} size={48} weight={700} />
    </g>
  ),
});

/** Rate mouse on the left, "1 message every X ms" and a stopwatch on the right. */
const Every = (rate: Rate, at = 1.2, extra?: string): Beat => ({
  ov: (t) => (
    <g>
      <Pop t={t} at={0} x={340} y={400}><Mouse rate={rate} w={200} /></Pop>
      <Pop t={t} at={at} x={870} y={300}><MsLine hz={Number(rate)} /></Pop>
      <Pop t={t} at={at + 0.3} x={870} y={510}><Stopwatch r={70} t={t} speed={Number(rate) / 4} /></Pop>
      {extra ? <Label t={t} at={0.6} x={340} y={640} text={extra} size={40} weight={700} color={RED} /> : null}
    </g>
  ),
});

const Ask = (rate: Rate, verb = "buy"): Beat => ({ ov: (t) => <AskCard t={t} rate={rate} verb={verb} /> });

/** Ticks and crosses, in the order they're said. */
const Verdict = (items: [string, boolean][], expr = "happy"): Beat => ({
  stick: () => ({ actors: [fig(150, "confident", expr)] }),
  ov: (t, d) => (
    <g>
      {items.map(([s, ok], i) => {
        const at = 0.3 + (i * (d * 0.55)) / items.length;
        const y = 240 + i * 130;
        return (
          <g key={s}>
            <Label t={t} at={at} x={640} y={y} text={s} size={46} />
            {ok ? <Tick t={t} at={at + 0.3} x={1080} y={y} s={1.1} /> : <Cross t={t} at={at + 0.3} x={1080} y={y} w={60} color={RED} />}
          </g>
        );
      })}
    </g>
  ),
});

const ladderPos = (i: number) => ({ x: 230 + i * 150, y: 610 - i * 62 });
const Ladder: React.FC<{ t: number; at: (i: number) => number }> = ({ t, at }) => (
  <g>
    {RATES.map((r, i) => {
      const p = ladderPos(i);
      return <Pop key={r} t={t} at={at(i)} x={p.x} y={p.y}><Mouse rate={r} w={95} /></Pop>;
    })}
  </g>
);

/** An eye that blinks now and then. */
const Eye: React.FC<{ t: number }> = ({ t }) => {
  const c = (t % 1.6) < 0.15 ? 0.08 : 1;
  return (
    <g>
      <path d="M-110 0 Q0 -80 110 0 Q0 80 -110 0 Z" fill="#fff" stroke={INK} strokeWidth={6} transform={`scale(1 ${c})`} />
      {c > 0.5 ? <circle r={30} fill={BLUE} stroke={INK} strokeWidth={4} /> : null}
      {c > 0.5 ? <circle r={12} fill={INK} /> : null}
    </g>
  );
};

/** Wireless waves next to a mouse. */
const Waves: React.FC = () => (
  <g fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round">
    <path d="M0 -30 A30 30 0 0 1 0 30" />
    <path d="M18 -50 A54 54 0 0 1 18 50" />
  </g>
);

/** Mouse app with a polling rate dropdown, and the dropdown's centre for marker circles. */
const MouseApp = (value: string) => (
  <SettingsPanel title="Mouse app" value={value} rows={[["DPI", "800"], ["Polling rate", value]]} w={560} />
);
const APP_DROP = { dx: 144, dy: 45 }; // dropdown centre relative to the panel centre

// ---------- the beats, in script order ----------
export const POLL_BEATS: Beat[] = [
  // ===== INTRO =====
  // 0 every move sends a tiny message: I'm here now
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={240} y={440}><Mouse w={170} /></Pop>
        <MessageFlow t={t} at={1.0} x1={340} x2={900} y={440} speed={0.9} />
        <Pop t={t} at={0.6} x={1030} y={430}><Tower s={1.1} t={t} /></Pop>
        <Pop t={t} at={3.4} x={400} y={210}><Bubble text="I'm here now!" w={320} size={38} /></Pop>
      </g>
    ),
  },
  // 1 how many per second = polling rate, in hertz
  {
    ov: (t) => (
      <g>
        <Label t={t} at={1.0} x={640} y={250} text="messages per second" size={60} weight={700} />
        <Label t={t} at={2.6} x={640} y={370} text="= polling rate" size={60} weight={700} color={RED} />
        <Label t={t} at={5.4} x={640} y={500} text="measured in Hz, like refresh rate" size={42} color={BLUE} />
      </g>
    ),
  },
  // 2 a 1000 Hz mouse: 1000 times every second
  {
    ov: (t) => {
      const n = Math.round(1000 * clamp01((t - 2.2) / 1.6));
      return (
        <g>
          <Pop t={t} at={0} x={340} y={400}><Mouse rate="1000" w={200} /></Pop>
          <Pop t={t} at={2.0} x={860} y={360}><Txt x={0} y={0} size={150} weight={700} color={RED}>{n}</Txt></Pop>
          <Label t={t} at={3.9} x={860} y={500} text="times every second" size={44} />
        </g>
      );
    },
  },
  // 3 more messages: your aim follows your hand more closely
  {
    ov: (t) => (
      <g>
        <g transform="translate(560 260)"><Swipe t={t} hz={125} at={0.4} w={680} h={150} dur={1.2} /></g>
        <Label t={t} at={1.0} x={1100} y={250} text="few messages" size={38} color={RED} />
        <g transform="translate(560 520)"><Swipe t={t} hz={1000} at={3.0} w={680} h={150} dur={1.2} color={GREEN} /></g>
        <Label t={t} at={3.6} x={1100} y={510} text="lots of messages" size={38} color={GREEN} />
      </g>
    ),
  },
  // 4 you can change it in the mouse app; almost nobody does
  {
    stick: () => ({ actors: [fig(1140, "shrug", "neutral", { face: "left" })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={600} y={380}>{MouseApp("1000 Hz")}</Pop>
        <MarkerCircle t={t} at={1.4} x={600 + APP_DROP.dx} y={380 + APP_DROP.dy} rx={125} ry={42} color={RED} seed="q4" />
      </g>
    ),
  },
  // 5 let's go through every polling rate
  {
    stick: () => ({ actors: [fig(95, "point_up", "happy", { face: "right" })] }),
    ov: (t) => <Ladder t={t} at={(i) => 0.3 + i * 0.35} />,
  },

  // ===== 125 HZ =====
  // 6 where it started; basic office mice
  Opener("125", "basic office mice", 2.6),
  // 7 one message every 8 ms
  Every("125", 0.6),
  // 8 fast swipe: only a few points, the rest is a guess
  {
    ov: (t) => (
      <g>
        <g transform="translate(640 380)"><Swipe t={t} hz={125} at={0.6} w={900} h={220} dur={2.2} /></g>
        <Label t={t} at={4.3} x={640} y={610} text="everything in between is a guess" size={44} weight={700} />
      </g>
    ),
  },
  // 9 emails, documents, browsing: you'll never notice
  {
    stick: () => ({
      props: [icon("envelope", 380, 330, 0.1, 110, "accent2", "Emails"), icon("book", 640, 330, 0.6, 110, "accent2", "Documents"), icon("globe", 900, 330, 1.1, 110, "accent2", "Browsing")],
    }),
    ov: (t) => <Label t={t} at={1.8} x={640} y={590} text="you'll never notice" size={46} weight={700} color={GREEN} />,
  },
  // 10 should you buy a 125 Hz mouse?
  Ask("125"),
  // 11 office yes, gaming no
  Verdict([["Office work", true], ["Gaming", false]]),

  // ===== 250 HZ =====
  // 12 doubles it: 1 message every 4 ms
  Every("250", 1.6, "x2"),
  // 13 older mice and some cheap wireless ones
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0.2} x={420} y={400}><Mouse w={170} color="#b9a78a" /></Pop>
        <Label t={t} at={0.6} x={420} y={610} text="older mice" size={42} />
        <Pop t={t} at={1.8} x={860} y={420}><g><Mouse w={170} color={RATE_COLOR["250"]} cable={false} /><g transform="translate(110 -90)"><Waves /></g></g></Pop>
        <Label t={t} at={2.2} x={860} y={610} text="cheap wireless" size={42} />
      </g>
    ),
  },
  // 14 should you use 250 Hz?
  Ask("250", "use"),
  // 15 only if it can't go higher; otherwise turn it up
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={640} y={360}>{MouseApp(t < 2.0 ? "250 Hz" : "1000 Hz")}</Pop>
        <MarkerCircle t={t} at={2.0} x={640 + APP_DROP.dx} y={360 + APP_DROP.dy} rx={125} ry={42} color={GREEN} seed="q15" />
        <Label t={t} at={2.2} x={640} y={590} text="turn it up!" size={52} weight={700} color={GREEN} />
      </g>
    ),
  },

  // ===== 500 HZ =====
  // 16 1 message every 2 ms
  Every("500", 1.2),
  // 17 the normal setting for years; people played fine
  {
    stick: () => ({ actors: [fig(360, "cheer", "happy")], props: [icon("star", 520, 200, 2.6, 70, "accent"), icon("star", 220, 220, 3.0, 60, "accent")] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.2} x={860} y={400}><Mouse rate="500" w={190} /></Pop>
        <Label t={t} at={0.8} x={860} y={620} text="normal for years" size={42} weight={700} />
      </g>
    ),
  },
  // 18 enough points to look smooth
  {
    ov: (t) => (
      <g>
        <g transform="translate(640 380)"><Swipe t={t} hz={500} at={0.2} w={900} h={220} dur={1.6} /></g>
        <Label t={t} at={2.0} x={640} y={610} text="smooth enough" size={46} weight={700} color={GREEN} />
      </g>
    ),
  },
  // 19 should you use 500 Hz?
  Ask("500", "use"),
  // 20 fine, but 1000 is free
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={360} y={400}><Mouse rate="500" w={170} /></Pop>
        <Tick t={t} at={0.8} x={500} y={250} s={1} />
        <FlowArrow t={t} at={2.0} x1={500} x2={720} y={420} n={0} />
        <Pop t={t} at={2.4} x={900} y={400}><Mouse rate="1000" w={190} /></Pop>
        <Label t={t} at={3.0} x={900} y={630} text="free upgrade" size={44} weight={700} color={GREEN} />
      </g>
    ),
  },

  // ===== 1000 HZ =====
  // 21 the standard today, one message every millisecond
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={360} y={420}><Mouse rate="1000" w={200} crown /></Pop>
        <Label t={t} at={1.0} x={360} y={650} text="the standard" size={44} weight={700} />
        <Pop t={t} at={2.4} x={880} y={340}><MsLine hz={1000} /></Pop>
      </g>
    ),
  },
  // 22 almost every gaming mouse, even cheap ones
  {
    ov: (t) => (
      <g>
        {["#9aa0a8", "#2e9d4b", BLUE, "#f06a1d"].map((c, i) => (
          <Pop key={c} t={t} at={0.2 + i * 0.3} x={260 + i * 250} y={390}><Mouse rate="1000" w={150} color={c} /></Pop>
        ))}
        <Label t={t} at={2.0} x={640} y={620} text="even the cheap ones" size={46} weight={700} />
      </g>
    ),
  },
  // 23 144 Hz monitor: about 7 messages per picture
  {
    ov: (t) => (
      <g>
        <Label t={t} at={1.2} x={640} y={150} text="144 Hz monitor: 144 pictures a second" size={42} weight={700} />
        <g transform="translate(640 330)"><FrameStrip t={t} at={2.6} frames={5} per={7} /></g>
        <Label t={t} at={7.2} x={640} y={520} text="about 7 mouse messages per picture" size={42} color={BLUE} />
        <Label t={t} at={11.4} x={640} y={610} text="every picture gets a fresh position" size={42} weight={700} color={GREEN} />
      </g>
    ),
  },
  // 24 should you buy a 1000 Hz mouse?
  Ask("1000"),
  // 25 yes, the sweet spot
  {
    stick: () => ({ actors: [fig(200, "cheer", "happy")] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={660} y={400}><Mouse rate="1000" w={200} crown /></Pop>
        <MarkerCircle t={t} at={1.0} x={660} y={360} rx={180} ry={250} color={RED} seed="q25" />
        <Tick t={t} at={1.6} x={920} y={220} s={1.4} />
        <Label t={t} at={2.2} x={1040} y={560} text="the sweet spot" size={46} weight={700} color={GREEN} />
      </g>
    ),
  },

  // ===== 2000 HZ =====
  // 26 every half a millisecond
  Every("2000", 1.2),
  // 27 saves at most half a millisecond; a blink is ~300x longer
  {
    ov: (t) => (
      <g>
        <Label t={t} at={0.4} x={340} y={260} text="1000 Hz: 1 ms" size={44} />
        <Label t={t} at={0.9} x={340} y={340} text="2000 Hz: 0.5 ms" size={44} />
        <Label t={t} at={1.8} x={340} y={460} text="you save 0.5 ms" size={50} weight={700} color={RED} />
        <Pop t={t} at={4.0} x={900} y={340}><Eye t={t} /></Pop>
        <Label t={t} at={4.6} x={900} y={500} text="one blink: about 150 ms" size={42} weight={700} />
      </g>
    ),
  },
  // 28 wireless batteries drain faster
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={380} y={420}><g><Mouse rate="2000" w={170} cable={false} /><g transform="translate(110 -90)"><Waves /></g></g></Pop>
        <Pop t={t} at={1.6} x={880} y={380}><Battery level={1 - 0.6 * clamp01((t - 2.2) / 2.6)} s={1.3} /></Pop>
        <Label t={t} at={2.6} x={880} y={540} text="drains faster" size={46} weight={700} color={RED} />
      </g>
    ),
  },
  // 29 should you buy a 2000 Hz mouse?
  Ask("2000"),
  // 30 only for fast shooters on a fast monitor; can't feel it? stay at 1000
  Verdict([["Fast shooters, fast monitor", true], ["Can't feel it? Stay at 1000", false]], "thinking"),

  // ===== 4000 HZ =====
  // 31 every quarter of a millisecond
  Every("4000", 1.4),
  // 32 4000 messages a second: a bit more work for the processor
  {
    ov: (t) => {
      const drops = [];
      for (let i = 0; i < 40; i++) {
        const x = 640 + ((i * 53) % 300) - 150;
        const p = ((t * 1.3 + i * 0.137) % 1);
        if (t < 1.0) break;
        drops.push(<circle key={i} cx={x} cy={170 + p * 200} r={7} fill={RED} opacity={1 - p * 0.6} />);
      }
      return (
        <g>
          <Label t={t} at={0.6} x={640} y={140} text="4000 messages every second" size={46} weight={700} />
          {drops}
          <Pop t={t} at={0} x={640} y={450}><Chip s={1.2} sweat={clamp01((t - 3.0) / 0.5)} t={t} /></Pop>
          <Label t={t} at={4.8} x={640} y={630} text="a bit more work for your CPU" size={44} />
        </g>
      );
    },
  },
  // 33 battery goes down a lot faster
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={640} y={360}><Battery level={1 - 0.9 * clamp01((t - 0.4) / 2.4)} s={1.6} /></Pop>
        <Label t={t} at={1.2} x={640} y={550} text="a lot faster" size={52} weight={700} color={RED} />
      </g>
    ),
  },
  // 34 should you buy a 4000 Hz mouse?
  Ask("4000"),
  // 35 serious competitive player maybe; everyone else won't notice
  Verdict([["Serious competitive player", true], ["Everyone else won't notice", false]], "thinking"),

  // ===== 8000 HZ =====
  // 36 every eighth of a millisecond
  Every("8000", 1.0),
  // 37 first one in 2021, now bragged about on boxes
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0.2} x={420} y={400}>
          <g>
            <rect x={-170} y={-200} width={340} height={400} rx={14} fill="#f3f4f6" stroke={INK} strokeWidth={6} />
            <g transform="translate(0 30)"><Mouse w={150} rate="8000" cable={false} /></g>
            <g transform="translate(120 -160) rotate(12) scale(1.35)">
              <path d="M0 -80 L22 -30 L76 -40 L40 0 L76 40 L22 30 L0 80 L-22 30 L-76 40 L-40 0 L-76 -40 L-22 -30 Z" fill={YELLOW} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <Txt x={0} y={2} size={22} weight={700} color={RED}>8000!</Txt>
            </g>
          </g>
        </Pop>
        <Label t={t} at={1.6} x={940} y={300} text="first one: 2021" size={48} weight={700} />
        <Label t={t} at={4.4} x={940} y={440} text="now on lots of boxes" size={44} />
      </g>
    ),
  },
  // 38 less than 1 ms saved; reviewers argue whether you can feel it
  {
    stick: () => ({ actors: [fig(820, "explain", "happy", { face: "right" }), fig(1080, "shrug", "thinking", { face: "left" })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.2} x={330} y={360}><Stopwatch r={100} t={t} speed={600} /></Pop>
        <Label t={t} at={1.0} x={330} y={540} text="less than 1 ms saved" size={42} weight={700} />
        <Pop t={t} at={4.2} x={720} y={300}><Bubble text="I can feel it!" w={280} size={32} tail="right" /></Pop>
        <Pop t={t} at={5.4} x={1120} y={240}><Bubble text="Can you though?" w={300} size={32} tail="left" /></Pop>
      </g>
    ),
  },
  // 39 battery drops to a fraction; older PCs can stutter
  {
    ov: (t) => {
      const jit = t > 4.2 ? Math.sin(t * 40) * 6 * (Math.floor(t * 8) % 3 === 0 ? 1 : 0) : 0;
      return (
        <g>
          <Pop t={t} at={0.3} x={370} y={360}><Battery level={0.12} s={1.3} /></Pop>
          <Label t={t} at={1.0} x={370} y={520} text="wireless battery: tiny" size={42} weight={700} color={RED} />
          <Pop t={t} at={3.8} x={900} y={380}><g transform={`translate(${jit} 0)`}><Tower s={1.1} t={t} /></g></Pop>
          <Label t={t} at={4.6} x={900} y={580} text="older PCs: stutter" size={42} weight={700} />
        </g>
      );
    },
  },
  // 40 should you buy an 8000 Hz mouse?
  Ask("8000"),
  // 41 only with a fast PC and 240 Hz+; everyone else: a number for the box
  Verdict([["Fast PC + 240 Hz or faster", true], ["Everyone else: a number for the box", false]], "thinking"),

  // ===== OUTRO =====
  // 42 the whole ladder
  {
    ov: (t) => <Ladder t={t} at={(i) => 2.6 + i * 0.95} />,
  },
  // 43 office anything, gaming 1000, pros try higher
  {
    ov: (t) => {
      const g = ladderPos(3);
      return (
        <g>
          <Ladder t={t} at={() => 0} />
          <Label t={t} at={0.8} x={230} y={440} text="office: any" size={36} weight={700} />
          <Label t={t} at={2.8} x={g.x} y={g.y - 160} text="gaming: 1000" size={36} weight={700} color={GREEN} />
          <MarkerCircle t={t} at={3.0} x={g.x} y={g.y - 10} rx={80} ry={115} color={RED} seed="q43" />
          <Label t={t} at={5.4} x={1070} y={570} text="pros: try higher" size={36} weight={700} color={BLUE} />
        </g>
      );
    },
  },
  // 44 check your mouse app: some come set lower
  {
    stick: () => ({ actors: [fig(150, "point", "surprised", { face: "right" })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={680} y={360}>{MouseApp("125 Hz")}</Pop>
        <MarkerCircle t={t} at={2.4} x={680 + APP_DROP.dx} y={360 + APP_DROP.dy} rx={125} ry={42} color={RED} seed="q44" />
        <Label t={t} at={3.4} x={680} y={590} text="check yours!" size={52} weight={700} color={RED} />
      </g>
    ),
  },
  // 45 watch this..
  {
    stick: () => ({ actors: [fig(640, "point_up", "happy", { scale: 1.2 })] }),
    ov: (t) => <Label t={t} at={0.6} x={640} y={230} text="watch this.." size={64} weight={700} />,
  },
];
