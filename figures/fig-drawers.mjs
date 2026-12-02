// Fig 5 · A card-catalog cabinet: one drawer per mechanism.
// Tested mechanisms are pulled out and full of index cards; future ones stay shut.
import { canvas, plate, k } from "./lib.mjs";

// Edit this list as the research progresses. out = how far the drawer is pulled (0 = shut).
const DRAWERS = [
  { label: "Emotional", readout: "emotional attachment to home · passed", out: 40 },
  { label: "Property", readout: "property attachment · active mortgage · passed", out: 40 },
  { label: "Impact", readout: "actual impact · flood, outage, damage · passed", out: 40 },
  { label: "Social", readout: "social influence · peer pressure · March, UF", out: 22 },
  { label: "TBD 5", readout: "mechanism 5 · to explore", out: 0 },
  { label: "TBD 6", readout: "mechanism 6 · to explore", out: 0 },
  { label: "TBD 7", readout: "mechanism 7 · to explore", out: 0 },
];
const CAB = { x: -46, y: -36, w: 92, d: 72, r: 2 };
const ROW = 17, PLINTH = 8;
const H = DRAWERS.length * ROW + 6;

export default function build() {
  const BASE = { x: -95, y: -70, w: 190, d: 170, r: 8 };
  const c = canvas({ width: 600, height: 420, azimuth: 52, points: [...k.boxCorners(BASE, -14, 0), [0, 0, PLINTH + H + 4], [0, CAB.y + CAB.d + 44, 0]] });
  const { P, S, L, D, at, step } = c;
  const out = [c.basePlate(BASE, { ruler: false })];

  // plinth and carcass
  out.push(S(k.slabOf(k.insetPlan(CAB, -3), 0, PLINTH, P, 3, 0.6), { tone: "lo" }));
  out.push(S(k.slabOf(CAB, PLINTH, H, P, 3, 0.6), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(CAB, -2), PLINTH + H, 3, P, 3, 0.6), { tone: "mid" }));
  out.push(c.labelPlate({ x: CAB.x + 10, y: CAB.y + 20, w: 34, d: 14, r: 1 }, PLINTH + H + 3));

  const front = CAB.y + CAB.d;
  // paint bottom drawer first
  for (let i = DRAWERS.length - 1; i >= 0; i--) {
    const d = DRAWERS[i];
    const z = PLINTH + 3 + (DRAWERS.length - 1 - i) * ROW;
    const fy = front + d.out;
    const parts = [];
    if (d.out > 0) {
      // drawer box sticking out of the carcass, with index cards inside
      const box = { x: CAB.x + 6, y: front - 2, w: CAB.w - 12, d: d.out + 2, r: 0.5 };
      parts.push(S(k.slabOf(box, z + 1, ROW - 5, P, 1), { tone: "mid" }));
      parts.push(S(k.slabOf(k.insetPlan(box, 1.4), z + ROW - 4.6, 0.01, P, 1), { tone: "lo", flat: true, crease: "none" }));
      for (let y = box.y + 4; y < box.y + box.d - 3; y += 4.5)
        parts.push(S(k.slabOf({ x: box.x + 4, y, w: box.w - 8, d: 0.8, r: 0 }, z + 2, ROW - 4, P, 1), { tone: "hi", crease: "none" }));
    }
    // drawer front, card-holder frame and pull
    const face = { x: CAB.x + 3, y: fy, w: CAB.w - 6, d: 2.4, r: 0.5 };
    parts.push(S(k.slabOf(face, z, ROW - 2, P, 1, 0.3), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: -9, y: fy + 2.4, w: 18, d: 0.8, r: 0.2 }, z + ROW - 9, 5, P, 1), { tone: "mid", crease: "none" }));
    parts.push(S(k.slabOf({ x: -6, y: fy + 2.4, w: 12, d: 2.4, r: 1 }, z + 2.5, 2.4, P, 2, 0.3), { tone: "hi" }));
    out.push(step(i, parts));
  }

  const done = DRAWERS.filter((d) => d.out >= 40).length;
  return plate({
    fig: "Fig 5",
    title: "Mechanism catalog",
    hint: "Hover a drawer",
    svg: c.svg("A card catalog cabinet with one drawer per evacuation mechanism", out.join("")),
    steps: DRAWERS,
    keys: [
      { mark: "raised", label: `Open drawers: ${done} mechanisms tested on Hurricane Ian` },
      { mark: "flat", label: "Half open: in progress · shut: still to explore" },
    ],
    caption: "Drawer list lives at the top of figures/fig-drawers.mjs; edit it and run node build.mjs.",
  });
}
