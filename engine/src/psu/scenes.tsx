import React from "react";
import { BLUE, Cross, GREEN, INK, Label, MarkerCircle, Pop, PriceTag, RED, Stopwatch, Tick, Txt, clamp01 } from "../kit";
import type { Beat } from "../scenes";
import {
  Bill, Bolt, BoltGrid, Bulb, BuyMedal, Fan, FlowArrow, Gauge, HEAT, HeatRising, Medal, PSU, Socket, TIERS, Thermo, Tier, Tower,
} from "./kit";

// ---------- helpers ----------
const fig = (x: number, pose = "stand", expression = "neutral", o: any = {}) => ({ x, pose, expression, keys: [], scale: 1, ...o });
const icon = (name: string, x: number, y: number, appear = 0, size = 90, color = "accent", label?: string) => ({
  type: "icon", name, x, y, appear, size, color, ...(label ? { label } : {}),
});

/** Medal next to a pointing figure, with a short label. */
const Opener = (tier: Tier, label: string, labelAt = 0.5): Beat => ({
  stick: () => ({ actors: [fig(220, "point", "happy", { face: "right" })] }),
  ov: (t) => (
    <g>
      <Pop t={t} at={0.05} x={640} y={350}><Medal tier={tier} w={250} /></Pop>
      <Label t={t} at={labelAt} x={640} y={560} text={label} size={50} weight={700} />
    </g>
  ),
});

/** The 100-bolt grid with its two counters. leaveAt = when the wasted ones float off. */
const Grid = (tier: Tier, leaveAt: number, withMedal = false): Beat => {
  const n = TIERS[tier].n;
  const gx = withMedal ? 720 : 520;
  const lx = withMedal ? 1100 : 990;
  return {
    ov: (t) => (
      <g>
        {withMedal ? <Pop t={t} at={0} x={250} y={370}><Medal tier={tier} w={200} /></Pop> : null}
        <g transform={`translate(${gx} 400)`}>
          <BoltGrid t={t} keep={n} at={0.2} leaveAt={leaveAt} cell={withMedal ? 28 : 31} />
        </g>
        <Pop t={t} at={0.9} x={lx} y={300}>
          <g>
            <Txt x={0} y={0} size={64} weight={700} color={GREEN}>{n}</Txt>
            <Txt x={0} y={52} size={30}>reach your PC</Txt>
          </g>
        </Pop>
        <Pop t={t} at={leaveAt + 0.2} x={lx} y={470}>
          <g>
            <Txt x={0} y={0} size={64} weight={700} color={HEAT}>{100 - n}</Txt>
            <Txt x={0} y={52} size={30}>turn into heat</Txt>
          </g>
        </Pop>
      </g>
    ),
  };
};

/** Wall -> power supply -> PC, with the watt numbers and the heat floating off the box. */
const WallFlow = (
  tier: Tier, wall: number, pcAt: number, wallAt: number, heatAt: number, extra?: (t: number, d: number) => React.ReactNode,
): Beat => ({
  ov: (t, d) => (
    <g>
      <Pop t={t} at={0} x={590} y={420}><PSU w={280} t={t} tier={tier} glow={clamp01((t - heatAt) / 0.5)} /></Pop>
      <Pop t={t} at={pcAt} x={1100} y={420}><Tower s={1} t={t} /></Pop>
      <FlowArrow t={t} at={pcAt + 0.2} x1={750} x2={1010} y={420} label="400 W" color={GREEN} />
      <Pop t={t} at={wallAt - 0.3} x={130} y={420}><Socket s={0.9} /></Pop>
      <FlowArrow t={t} at={wallAt} x1={200} x2={430} y={420} label={`${wall} W`} color={INK} />
      <g transform="translate(590 320)"><HeatRising t={t} at={heatAt} n={3} spread={150} h={70} /></g>
      <Label t={t} at={heatAt + 0.2} x={590} y={190} text={`${wall - 400} W of heat`} size={46} weight={700} color={HEAT} />
      {extra ? extra(t, d) : null}
    </g>
  ),
});

const Buy = (tier: Tier): Beat => ({ ov: (t) => <BuyMedal t={t} tier={tier} /> });

/** Ticks and crosses, in the order they're said. */
const Verdict = (items: [string, boolean][], expr = "happy"): Beat => ({
  stick: () => ({ actors: [fig(170, "confident", expr)] }),
  ov: (t, d) => (
    <g>
      {items.map(([s, ok], i) => {
        const at = 0.3 + (i * (d * 0.55)) / items.length;
        const y = 220 + i * 120;
        return (
          <g key={s}>
            <Label t={t} at={at} x={640} y={y} text={s} size={48} />
            {ok ? <Tick t={t} at={at + 0.3} x={1030} y={y} s={1.1} /> : <Cross t={t} at={at + 0.3} x={1030} y={y} w={60} color={RED} />}
          </g>
        );
      })}
    </g>
  ),
});

const LADDER: Tier[] = ["white", "bronze", "silver", "gold", "platinum", "titanium"];
const ladderPos = (i: number) => ({ x: 190 + i * 180, y: 600 - i * 72 });
const Ladder: React.FC<{ t: number; at: (i: number) => number; dx?: number }> = ({ t, at, dx = 0 }) => (
  <g>
    {LADDER.map((tier, i) => {
      const p = ladderPos(i);
      return <Pop key={tier} t={t} at={at(i)} x={p.x + dx} y={p.y}><Medal tier={tier} w={130} /></Pop>;
    })}
  </g>
);

// ---------- the beats, in script order ----------
export const PSU_BEATS: Beat[] = [
  // ===== INTRO =====
  // 0 Every PC has a box inside... The power supply.
  {
    stick: () => ({ actors: [fig(260, "point", "happy", { face: "right" })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={760} y={370}><Tower s={1.6} t={t} /></Pop>
        <MarkerCircle t={t} at={3.2} x={760} y={469} rx={100} ry={48} color={RED} seed="p0" />
        <Label t={t} at={3.5} x={760} y={600} text="the power supply" size={46} weight={700} color={RED} />
      </g>
    ),
  },
  // 1 takes electricity from the wall and turns it into the kind your parts can use
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0.9} x={170} y={400}><Socket s={1} /></Pop>
        <Label t={t} at={1.2} x={170} y={530} text="the wall" size={36} />
        <FlowArrow t={t} at={1.6} x1={240} x2={470} y={400} />
        <Pop t={t} at={0} x={640} y={400}><PSU w={280} t={t} /></Pop>
        <FlowArrow t={t} at={3.6} x1={810} x2={1000} y={400} color={GREEN} />
        <Pop t={t} at={3.9} x={1110} y={400}><Tower s={1} t={t} /></Pop>
        <Label t={t} at={4.6} x={1110} y={560} text="your PC parts" size={36} />
      </g>
    ),
  },
  // 2 It can't pass all of it on... turns into heat.
  {
    ov: (t) => (
      <g>
        <FlowArrow t={t} at={0.3} x1={110} x2={440} y={420} />
        <Pop t={t} at={0} x={640} y={420}><PSU w={340} t={t} glow={clamp01((t - 4.2) / 0.6)} /></Pop>
        <FlowArrow t={t} at={1.2} x1={840} x2={1170} y={420} color={GREEN} n={3} />
        <g transform="translate(640 300)"><HeatRising t={t} at={4.2} n={4} spread={220} h={80} /></g>
        <Label t={t} at={4.8} x={640} y={150} text="lost as heat" size={56} weight={700} color={HEAT} />
      </g>
    ),
  },
  // 3 louder fans, a warmer room, a bigger bill
  {
    ov: (t) => {
      const lvl = 0.3 + 0.5 * clamp01((t - 2.0) / 1.5);
      return (
        <g>
          <Pop t={t} at={0.6} x={290} y={360}><Fan t={t} speed={4} r={80} /></Pop>
          <Label t={t} at={0.9} x={290} y={520} text="louder fans" size={40} />
          <Pop t={t} at={1.8} x={640} y={360}><Thermo level={lvl} s={1} /></Pop>
          <Label t={t} at={2.1} x={640} y={520} text="warmer room" size={40} />
          <Pop t={t} at={3.0} x={990} y={340}><Bill text="$$" s={0.9} /></Pop>
          <Label t={t} at={3.3} x={990} y={520} text="bigger bill" size={40} />
        </g>
      );
    },
  },
  // 4 How much does it waste? The medals on the box. Bronze, Silver, Gold...
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={330} y={400}><PSU w={340} t={t} tier="gold" /></Pop>
        <MarkerCircle t={t} at={3.4} x={228} y={372} rx={62} ry={74} color={RED} seed="p4" />
        <Pop t={t} at={5.4} x={760} y={390}><Medal tier="bronze" w={150} /></Pop>
        <Pop t={t} at={6.0} x={930} y={390}><Medal tier="silver" w={150} /></Pop>
        <Pop t={t} at={6.6} x={1100} y={390}><Medal tier="gold" w={150} /></Pop>
      </g>
    ),
  },
  // 5 80 Plus program: out of every 100 watts from the wall, how many reach your PC?
  {
    ov: (t) => (
      <g>
        <Label t={t} at={0.4} x={640} y={140} text="the 80 Plus program" size={48} weight={700} />
        <g transform="translate(480 420)"><BoltGrid t={t} keep={100} at={3.4} leaveAt={99} cell={27} /></g>
        <Label t={t} at={4.2} x={480} y={580} text="100 watts from the wall" size={34} />
        <Pop t={t} at={6.6} x={1000} y={360}><Tower s={0.9} t={t} /></Pop>
        <Pop t={t} at={7.4} x={1000} y={540}><Txt x={0} y={0} size={44} weight={700} color={BLUE}>how many make it?</Txt></Pop>
      </g>
    ),
  },
  // 6 A watt is a unit of power. A gaming PC might use around 400.
  {
    stick: () => ({ actors: [fig(300, "stand", "happy", { face: "right" })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.3} x={520} y={260}><Bolt s={70} /></Pop>
        <Label t={t} at={0.6} x={520} y={340} text="watt = power" size={36} />
        <Pop t={t} at={2.6} x={880} y={430}><Tower s={1.2} t={t} /></Pop>
        <Label t={t} at={3.6} x={880} y={210} text="about 400 watts" size={52} weight={700} color={RED} />
      </g>
    ),
  },
  // 7 numbers are for a power supply at about half its limit
  {
    stick: () => ({ actors: [fig(200, "explain", "happy", { face: "right" })] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.3} x={700} y={470}><Gauge value={0.5 * clamp01((t - 2.6) / 1.2)} s={1.5} /></Pop>
        <Label t={t} at={3.6} x={700} y={590} text="about half its limit" size={44} weight={700} />
        <Label t={t} at={5.0} x={700} y={180} text="where it works best" size={40} color={GREEN} />
      </g>
    ),
  },
  // 8 climb the medals
  {
    stick: () => ({ actors: [fig(110, "point_up", "happy", { face: "right" })] }),
    ov: (t) => <Ladder t={t} at={(i) => 0.3 + i * 0.4} dx={70} />,
  },

  // ===== 80 PLUS =====
  // 9 the first level is just called 80 Plus, a.k.a. White
  Opener("white", "a.k.a. \"White\"", 3.0),
  // 10 80 reach your PC, 20 turn into heat
  Grid("white", 3.8),
  // 11 400 W PC pulls ~500, wastes 100... like an old light bulb
  WallFlow("white", 500, 0.5, 3.0, 5.4, (t) => (
    <g>
      <Pop t={t} at={8.0} x={590} y={610}><g><Bulb t={t} s={0.55} /></g></Pop>
      <Label t={t} at={8.4} x={830} y={610} text="like an old bulb" size={36} color={HEAT} />
    </g>
  )),
  // 12 should you buy 80 Plus?
  Buy("white"),
  // 13 office PC yes, graphics card no
  Verdict([["Cheap office PC", true], ["Anything with a graphics card", false]]),

  // ===== BRONZE =====
  // 14 where budget power supplies start
  Opener("bronze", "where budget starts", 0.6),
  // 15 85 reach, 15 heat
  Grid("bronze", 2.9),
  // 16 470 from the wall, 70 wasted. Already less heat.
  WallFlow("bronze", 470, 0.4, 2.4, 4.4, (t) => <Label t={t} at={6.4} x={590} y={620} text="already less heat" size={40} color={GREEN} />),
  // 17 should you buy Bronze?
  Buy("bronze"),
  // 18 yes on a budget, but pick a good model
  {
    stick: () => ({ actors: [fig(170, "confident", "happy")] }),
    ov: (t) => (
      <g>
        <Label t={t} at={0.4} x={560} y={220} text="Tight budget" size={48} />
        <Tick t={t} at={0.8} x={860} y={220} s={1.1} />
        <Pop t={t} at={3.4} x={560} y={430}><PSU w={220} t={t} /></Pop>
        <Label t={t} at={3.7} x={560} y={570} text="badly built no-name box" size={36} />
        <Cross t={t} at={5.4} x={560} y={430} w={150} h={120} color={RED} />
        <Pop t={t} at={5.8} x={930} y={430}><Tower s={0.8} t={t} on={false} /></Pop>
        <Label t={t} at={6.2} x={930} y={560} text="can damage parts" size={34} color={RED} />
        <Label t={t} at={2.2} x={560} y={290} text="(just check reviews)" size={34} color={BLUE} />
      </g>
    ),
  },

  // ===== SILVER =====
  // 19 88 reach, 12 heat
  Grid("silver", 3.6, true),
  // 20 you'll almost never see Silver in stores
  {
    ov: (t) => (
      <g>
        <line x1={120} y1={510} x2={1160} y2={510} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {[220, 430, 850, 1060].map((x, i) => (
          <Pop key={x} t={t} at={0.2 + i * 0.15} x={x} y={437}><PSU w={180} t={0} tier="gold" /></Pop>
        ))}
        <Pop t={t} at={1.6} x={640} y={437}>
          <g>
            <rect x={-90} y={-56} width={180} height={112} rx={10} fill="none" stroke="#9aa0a8" strokeWidth={4} strokeDasharray="14 10" />
            <Txt x={0} y={0} size={60} weight={700} color="#9aa0a8">?</Txt>
          </g>
        </Pop>
        <Label t={t} at={2.4} x={640} y={600} text="Silver?" size={46} weight={700} color="#868b94" />
      </g>
    ),
  },
  // 21 companies skip it and go to Gold
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={360} y={370}><Medal tier="silver" w={210} /></Pop>
        <Cross t={t} at={1.2} x={360} y={370} w={190} color={RED} />
        <FlowArrow t={t} at={2.0} x1={520} x2={720} y={370} color={INK} n={0} />
        <Pop t={t} at={2.4} x={900} y={370}><Medal tier="gold" w={250} /></Pop>
        <Label t={t} at={3.8} x={900} y={600} text="looks better on the box" size={40} />
      </g>
    ),
  },
  // 22 should you buy Silver?
  Buy("silver"),
  // 23 sure, but you probably won't find one
  {
    stick: (d) => ({ actors: [fig(380, "think", "thinking", { face: "right" })], props: [icon("magnifier", 640, 300, 0.2, 120, "accent2")] }),
    ov: (t) => (
      <g>
        <Label t={t} at={1.2} x={900} y={260} text="good price? sure" size={44} />
        <Tick t={t} at={1.6} x={1170} y={260} s={0.9} />
        <Label t={t} at={3.0} x={900} y={420} text="but they're rare" size={44} color={RED} />
      </g>
    ),
  },

  // ===== GOLD =====
  // 24 the one you see everywhere
  Opener("gold", "the one you see everywhere", 0.4),
  // 25 90 reach, 10 heat
  Grid("gold", 2.7),
  // 26 ~445 from the wall, 55 W less heat than 80 Plus
  WallFlow("gold", 445, 0.3, 2.4, 3.8, (t) => (
    <Label t={t} at={7.6} x={640} y={630} text="55 W less heat than 80 Plus" size={42} weight={700} color={GREEN} />
  )),
  // 27 4 hours a day, Bronze -> Gold saves about $6 a year
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={2.0} x={330} y={360}><Stopwatch r={90} t={t} speed={120} /></Pop>
        <Label t={t} at={2.4} x={330} y={520} text="gaming 4 hours a day" size={40} />
        <Pop t={t} at={4.4} x={890} y={140}>
          <g>
            <g transform="translate(-130 30) scale(0.55)"><Medal tier="bronze" w={160} /></g>
            <Txt x={0} y={30} size={60} weight={700}>→</Txt>
            <g transform="translate(130 30) scale(0.55)"><Medal tier="gold" w={160} /></g>
          </g>
        </Pop>
        <Pop t={t} at={5.4} x={890} y={440}><Bill text="$6/year" size={36} s={1.05} /></Pop>
        <Label t={t} at={5.8} x={890} y={600} text="saved" size={40} weight={700} color={GREEN} />
      </g>
    ),
  },
  // 28 not to save money: cooler and quieter, costs a little more
  {
    ov: (t) => {
      const spin = t < 3 ? t * 3 : 9 + (t - 3) * 0.8;
      return (
        <g>
          <Pop t={t} at={0} x={330} y={360}><Fan t={spin} speed={1} r={85} /></Pop>
          <Label t={t} at={4.2} x={330} y={530} text="quieter" size={44} weight={700} color={GREEN} />
          <Pop t={t} at={4.6} x={640} y={360}><Thermo level={0.3} s={1} /></Pop>
          <Label t={t} at={4.9} x={640} y={530} text="cooler" size={44} weight={700} color={BLUE} />
          <Pop t={t} at={6.6} x={960} y={360}><PriceTag text="+ a little" w={230} /></Pop>
          <Label t={t} at={7.0} x={960} y={530} text="vs Bronze" size={40} />
        </g>
      );
    },
  },
  // 29 should you buy Gold?
  Buy("gold"),
  // 30 yes, the sweet spot
  {
    stick: () => ({ actors: [fig(200, "cheer", "happy")] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={660} y={360}><Medal tier="gold" w={260} /></Pop>
        <MarkerCircle t={t} at={1.2} x={660} y={340} rx={200} ry={230} color={RED} seed="p30" />
        <Tick t={t} at={1.8} x={950} y={200} s={1.4} />
        <Label t={t} at={2.4} x={1020} y={560} text="the sweet spot" size={46} weight={700} color={GREEN} />
      </g>
    ),
  },

  // ===== PLATINUM =====
  // 31 92 reach, 8 heat
  Grid("platinum", 3.4, true),
  // 32 just 2 more than Gold
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={380} y={370}><Medal tier="gold" w={220} /></Pop>
        <Pop t={t} at={0.5} x={900} y={370}><Medal tier="platinum" w={220} /></Pop>
        <Label t={t} at={2.0} x={640} y={360} text="+2" size={90} weight={700} color={GREEN} />
        <Label t={t} at={2.4} x={640} y={600} text="out of every 100 watts" size={40} />
      </g>
    ),
  },
  // 33 but Platinum costs quite a bit more
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={380} y={330}><Medal tier="gold" w={180} /></Pop>
        <Pop t={t} at={0} x={900} y={330}><Medal tier="platinum" w={180} /></Pop>
        <Pop t={t} at={0.8} x={380} y={580}><PriceTag text="$" w={150} /></Pop>
        <Pop t={t} at={1.6} x={900} y={580}><PriceTag text="$$$" w={190} /></Pop>
      </g>
    ),
  },
  // 34 should you buy Platinum?
  Buy("platinum"),
  // 35 only on sale near Gold price, or PC runs all day
  Verdict([["On sale near the Gold price", true], ["PC runs all day, every day", true], ["A normal gaming PC", false]]),

  // ===== TITANIUM =====
  // 36 the top medal in normal stores
  Opener("titanium", "the top one in stores", 0.6),
  // 37 94 reach, 6 heat
  Grid("titanium", 3.0),
  // 38 also tested when the PC is barely doing anything
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0.3} x={300} y={390}><Tower s={1.2} t={t * 0.2} /></Pop>
        <Label t={t} at={2.8} x={300} y={580} text="sitting on the desktop" size={36} />
        <Pop t={t} at={1.4} x={820} y={450}><Gauge value={0.1} s={1.3} /></Pop>
        <Label t={t} at={1.8} x={820} y={530} text="barely working" size={38} weight={700} />
        <Label t={t} at={5.4} x={820} y={180} text="only Titanium tests this" size={44} weight={700} color={GREEN} />
      </g>
    ),
  },
  // 39 Ruby, for big data centers
  {
    stick: () => ({
      props: [icon("server", 830, 380, 3.0, 120, "ink"), icon("server", 980, 380, 3.2, 120, "ink"), icon("server", 1130, 380, 3.4, 120, "ink")],
    }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.6} x={360} y={370}><Medal tier="ruby" w={220} num={false} /></Pop>
        <Label t={t} at={3.8} x={980} y={540} text="for big data centers" size={42} weight={700} />
        <Label t={t} at={5.0} x={360} y={600} text="not your PC" size={40} color={RED} />
      </g>
    ),
  },
  // 40 should you buy Titanium?
  Buy("titanium"),
  // 41 normal gaming PC no; servers and always-on yes
  Verdict([["A normal gaming PC", false], ["Pay a lot more to save a few $", false], ["Servers, always-on PCs", true]], "thinking"),

  // ===== OUTRO =====
  // 42 the whole ladder
  {
    ov: (t) => <Ladder t={t} at={(i) => 2.4 + i * 0.62} />,
  },
  // 43 budget Bronze, most people Gold, always-on Platinum or Titanium
  {
    ov: (t) => {
      const b = ladderPos(1), g = ladderPos(3), p = ladderPos(4), ti = ladderPos(5);
      return (
        <g>
          <Ladder t={t} at={() => 0} />
          <Label t={t} at={0.9} x={b.x} y={b.y + 95} text="budget" size={36} weight={700} />
          <Label t={t} at={2.3} x={g.x} y={g.y - 170} text="most people" size={36} weight={700} color={GREEN} />
          <MarkerCircle t={t} at={2.5} x={g.x} y={g.y - 20} rx={95} ry={110} color={RED} seed="p43" />
          <Label t={t} at={4.2} x={(p.x + ti.x) / 2} y={p.y + 110} text="always on" size={36} weight={700} />
        </g>
      );
    },
  },
  // 44 the medal doesn't tell you build quality: check reviews
  {
    stick: () => ({ props: [icon("magnifier", 960, 330, 7.4, 130, "accent2")] }),
    ov: (t) => (
      <g>
        <Pop t={t} at={0.2} x={400} y={350}><PSU w={340} t={t} tier="gold" /></Pop>
        <Label t={t} at={2.0} x={400} y={540} text="wastes how much? ✓" size={38} color={GREEN} />
        <Label t={t} at={4.6} x={400} y={610} text="built well? it can't tell" size={38} color={RED} />
        <Label t={t} at={7.8} x={960} y={500} text="check reviews" size={44} weight={700} />
        <Label t={t} at={8.2} x={960} y={560} text="for the exact model" size={34} />
      </g>
    ),
  },
  // 45 wattage is a different number: 650 or 850 W
  {
    ov: (t) => (
      <g>
        <Pop t={t} at={0} x={400} y={390}><PSU w={380} t={t} tier="gold" /></Pop>
        <Label t={t} at={3.4} x={900} y={250} text="wattage = how much it can give" size={38} />
        <Pop t={t} at={6.6} x={900} y={420}>
          <g>
            <rect x={-150} y={-70} width={300} height={140} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
            <Txt x={0} y={4} size={90} weight={700}>850 W</Txt>
          </g>
        </Pop>
        <MarkerCircle t={t} at={7.4} x={900} y={420} rx={190} ry={100} color={RED} seed="p45" />
        <Label t={t} at={8.0} x={900} y={590} text="a different question" size={36} color={BLUE} />
      </g>
    ),
  },
  // 46 watch this..
  {
    stick: () => ({ actors: [fig(640, "point_up", "happy", { scale: 1.2 })] }),
    ov: (t) => <Label t={t} at={0.6} x={640} y={230} text="watch this.." size={64} weight={700} />,
  },
];
