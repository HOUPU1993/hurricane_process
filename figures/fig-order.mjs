// Fig 2 · A block of houses under a mandatory evacuation order.
// Cleared lots show only a footprint; houses that stayed light up by reason.
// NOTE: the counts are illustrative placeholders, not results.
import { canvas, plate, k } from "./lib.mjs";

const BASE = { x: -150, y: -100, w: 300, d: 200, r: 8 };
const ZONE = { x: -128, y: -80, w: 196, d: 150, r: 6 };
const COLS = 6, ROWS = 4, PITCH_X = 30, PITCH_Y = 34;

// Per lot: -1 = evacuated, 0..3 = stayed for reason n (row-major, back to front).
const LOTS = [
  -1, 0, -1, -1, 2, -1,
  1, -1, -1, 3, -1, 0,
  -1, -1, 2, -1, 1, -1,
  0, -1, -1, 1, -1, 2,
];

export default function build() {
  const c = canvas({ width: 640, height: 400, azimuth: 40, points: [...k.boxCorners(BASE, -14, 0), [0, 0, 40]] });
  const { P, S, L, D, at, step } = c;
  const out = [c.basePlate(BASE, { ruler: false })];

  // Zone: a low curb around the ordered area, plus the exit road on the right.
  out.push(S(k.slabOf(ZONE, 0, 1.2, P, 6), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(ZONE, 3), 1.2, P, 5), { tone: "mid", dashed: true }));
  const road = { x: ZONE.x + ZONE.w + 6, y: BASE.y + 8, w: 22, d: BASE.d - 16, r: 2 };
  out.push(S(k.slabOf(road, 0, 1, P, 3), { tone: "lo", crease: "none" }));
  for (let y = road.y + 6; y < road.y + road.d - 8; y += 10)
    out.push(L(k.lineOnTop([road.x + road.w / 2, y], [road.x + road.w / 2, y + 5], 1, P), { tone: "mid" }));

  // Lots, painted back to front.
  const lots = [];
  for (let r = 0; r < ROWS; r++)
    for (let q = 0; q < COLS; q++) {
      const x = ZONE.x + 14 + q * PITCH_X;
      const y = ZONE.y + 12 + r * PITCH_Y;
      lots.push({ x, y, kind: LOTS[r * COLS + q] });
    }
  for (const lot of c.byDepth(lots, (l) => [l.x + 10, l.y + 10])) {
    const plan = { x: lot.x, y: lot.y, w: 20, d: 20, r: 1 };
    if (lot.kind < 0) {
      out.push(L(k.planOutline(plan, 1.2, P, 2), { tone: "faint" }));
      out.push(D([at([lot.x + 10, lot.y + 10, 1.2])], { size: 0.5, tone: "lo" }));
      continue;
    }
    const parts = [
      S(k.slabOf(plan, 1.2, 12, P, 2, 0.4), { tone: "hi" }),
      S(k.slabOf(k.insetPlan(plan, 3), 13.2, 5, P, 2, 0.4), { tone: "hi" }),
      D([at([lot.x + 10, lot.y + 10, 18.2])], { size: 0.5, tone: "mid" }),
    ];
    out.push(step(lot.kind, parts));
  }

  // Cars already on the exit road (the ones who left).
  for (const y of c.byDepth([road.y + 22, road.y + 70, road.y + 120], (y) => [road.x + 10, y])) {
    const car = { x: road.x + 5, y, w: 12, d: 18, r: 2 };
    out.push(S(k.slabOf(car, 1, 4, P, 3, 0.4), { tone: "mid" }));
    out.push(S(k.slabOf(k.insetPlan(car, 2.5), 5, 3, P, 3, 0.4), { tone: "mid" }));
  }

  const stayed = LOTS.filter((v) => v >= 0).length;
  const n = (i) => LOTS.filter((v) => v === i).length;
  return plate({
    fig: "Fig 2",
    title: "Mandatory evacuation order",
    hint: "Hover a house that stayed",
    svg: c.svg("A block of houses under an evacuation order; some stayed", out.join("")),
    steps: [
      { label: "Capacity", readout: `no means to leave · ${n(0)} of ${stayed} stayed` },
      { label: "Trust", readout: `distrust of officials · ${n(1)} of ${stayed}` },
      { label: "Risk signal", readout: `signal not strong enough · ${n(2)} of ${stayed}` },
      { label: "Other", readout: `other reasons · ${n(3)} of ${stayed}` },
    ],
    keys: [
      { mark: "raised", label: "Houses that stayed despite the order" },
      { mark: "dim", label: "Empty footprints: households that left" },
      { mark: "dashed", label: "Boundary of the ordered zone" },
    ],
    caption: "Illustrative only. A risk-level order treats every house in the zone the same; the reasons people stay are not the same.",
  });
}
