// Fig 4 · A mixing desk with one channel strip per evacuation stage.
// Each strip has a fader per motivation; the fader position is its weight at that stage.
// NOTE: fader values are placeholders until results are in.
import { canvas, plate, k } from "./lib.mjs";

const BASE = { x: -170, y: -75, w: 340, d: 150, r: 8 };
const MECHS = ["attachment", "risk perception", "social influence", "capacity"];
const PHASES = [
  { label: "Pre-landfall", values: [0.75, 0.4, 0.5, 0.6] },
  { label: "Landfall", values: [0.5, 0.9, 0.6, 0.35] },
  { label: "Post-landfall", values: [0.3, 0.65, 0.85, 0.5] },
];
const STRIP_W = 90, STRIP_D = 112, STRIP_H = 8, GAP = 14;

export default function build() {
  const c = canvas({ width: 660, height: 390, azimuth: 36, points: [...k.boxCorners(BASE, -14, 0), [0, 0, 22]] });
  const { P, S, L, D, at, step } = c;
  const out = [c.basePlate(BASE)];

  const x0 = -((STRIP_W * 3 + GAP * 2) / 2);
  PHASES.forEach((phase, i) => {
    const sx = x0 + i * (STRIP_W + GAP);
    const strip = { x: sx, y: -62, w: STRIP_W, d: STRIP_D, r: 3 };
    const parts = [S(k.slabOf(strip, 0, STRIP_H, P, 4, 0.6), { tone: "mid" })];
    parts.push(L(k.planOutline(k.insetPlan(strip, 3), STRIP_H, P, 3), { tone: "faint" }));
    // corner screws
    parts.push(D(k.corners(strip, 4).map(([x, y]) => at([x, y, STRIP_H])), { size: 0.45 }));
    // fader slots and caps, back to front along y
    const slotY0 = strip.y + 14, slotY1 = strip.y + STRIP_D - 22;
    phase.values.forEach((v, m) => {
      const x = sx + 14 + m * ((STRIP_W - 28) / 3);
      parts.push(S(k.slabOf({ x: x - 1.6, y: slotY0, w: 3.2, d: slotY1 - slotY0, r: 1.4 }, STRIP_H - 0.6, 0.6, P, 3), { tone: "lo", crease: "none", flat: true }));
      const ticks = k.topTicks(slotY0 + 2, slotY1 - 2, 6, 3, x + 3.5, STRIP_H, [1.6, 3], P, "y");
      parts.push(L(ticks.minor, { tone: "faint" }), L(ticks.major, { tone: "lo" }));
      const y = slotY1 - v * (slotY1 - slotY0);
      const cap = { x: x - 4, y: y - 3, w: 8, d: 6, r: 1 };
      parts.push(S(k.slabOf(cap, STRIP_H, 5, P, 2, 0.4), { tone: "hi" }));
      parts.push(L(k.lineOnTop([cap.x, y], [cap.x + cap.w, y], STRIP_H + 5, P), { tone: "mid" }));
    });
    // channel knob at the front of the strip
    const kx = sx + STRIP_W / 2, ky = strip.y + STRIP_D - 10;
    parts.push(S(k.cylinder(kx, ky, 5, STRIP_H, 4, P, 28), { tone: "hi" }));
    parts.push(L(k.knurl(kx, ky, 5, STRIP_H, STRIP_H + 4, 30, P), { tone: "lo" }));
    parts.push(L(k.lineOnTop([kx, ky], [kx, ky + 5], STRIP_H + 4, P), { tone: "hi" }));
    out.push(step(i, parts));
  });

  const top = (vals) => MECHS[vals.indexOf(Math.max(...vals))];
  return plate({
    fig: "Fig 4",
    title: "Motivation mixing desk",
    hint: "Hover a channel strip",
    svg: c.svg("A mixing desk with three channel strips for the stages of evacuation", out.join("")),
    steps: PHASES.map((p) => ({ label: p.label, readout: `${p.label.toLowerCase()} · strongest: ${top(p.values)}` })),
    keys: [
      { mark: "raised", label: `Faders, left to right: ${MECHS.join(", ")}` },
      { mark: "flat", label: "Fader height: placeholder weight at that stage" },
    ],
    caption: "Placeholder values. The question for this section: which motivations dominate at each stage, and which stay constant?",
  });
}
