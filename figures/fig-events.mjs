// Fig 6 · Specimen trays, one per hurricane. Each tray holds that event's GPS traces (dots).
// A small inspection lamp moves to the active tray.
import { canvas, plate, k } from "./lib.mjs";

// TODO: replace placeholder events with the storms in hurricane_evacuation_zone.
const EVENTS = [
  { label: "Ian 2022", readout: "Hurricane Ian · 2022 · FL · analyzed", density: 1 },
  { label: "Event 2", readout: "event 2 · data prepared", density: 0.55 },
  { label: "Event 3", readout: "event 3 · data prepared", density: 0.55 },
  { label: "Event 4", readout: "event 4 · data prepared", density: 0.55 },
  { label: "Event 5", readout: "event 5 · data prepared", density: 0.55 },
];
const BASE = { x: -200, y: -60, w: 400, d: 120, r: 8 };
const TRAY = 58, PITCH = 72;

// deterministic pseudo-random points
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export default function build() {
  const c = canvas({ width: 680, height: 360, azimuth: 30, points: [...k.boxCorners(BASE, -14, 0), [0, -30, 60]] });
  const { P, S, L, D, at, step, only } = c;
  const out = [c.basePlate(BASE)];

  // rail behind the trays that the lamp rides on
  const rail = { x: BASE.x + 20, y: -46, w: BASE.w - 40, d: 6, r: 1 };
  out.push(S(k.slabOf(rail, 0, 4, P, 2, 0.4), { tone: "mid" }));
  for (const x of [rail.x - 4, rail.x + rail.w]) out.push(S(k.slabOf({ x, y: rail.y - 2, w: 4, d: 10, r: 1 }, 0, 7, P, 2, 0.4), { tone: "mid" }));

  const x0 = -((EVENTS.length - 1) * PITCH) / 2;
  EVENTS.forEach((ev, i) => {
    const cx = x0 + i * PITCH;
    // lamp: carriage on the rail, post, arm and head over the tray (only for the active event)
    out.push(only(i, [
      S(k.slabOf({ x: cx - 7, y: rail.y - 2, w: 14, d: 10, r: 1.5 }, 4, 5, P, 2, 0.4), { tone: "mid" }),
      S(k.cylinder(cx, rail.y + 3, 1.6, 9, 46, P, 14), { tone: "mid", crease: "none" }),
      S(k.slabOf({ x: cx - 1.5, y: rail.y + 1, w: 3, d: 30, r: 0.8 }, 55, 3, P, 1), { tone: "mid" }),
      S(k.cylinder(cx, rail.y + 31, 6, 50, 6, P, 28, 0.4), { tone: "hi", lit: true }),
    ]));
    const tray = { x: cx - TRAY / 2, y: -34, w: TRAY, d: 64, r: 3 };
    const r = rng(1000 + i * 77);
    const n = Math.round(90 * ev.density);
    const pts = Array.from({ length: n }, () => {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 20;
      return at([cx + Math.cos(a) * rad * 1.1, -2 + Math.sin(a) * rad, 3.2]);
    });
    out.push(step(i, [
      S(k.slabOf(tray, 0, 4, P, 3, 0.5), { tone: "mid" }),
      L(k.planOutline(k.insetPlan(tray, 3), 4, P, 3), { tone: "lo" }),
      D(pts, { size: 0.55, tone: "mid" }),
      c.labelPlate({ x: tray.x + 6, y: tray.y + tray.d - 13, w: 26, d: 9, r: 1 }, 4),
    ]));
  });

  return plate({
    fig: "Fig 6",
    title: "Multi-event specimen trays",
    hint: "Hover a tray",
    svg: c.svg("Five specimen trays, one per hurricane, with GPS traces as dots", out.join("")),
    steps: EVENTS,
    keys: [
      { mark: "raised", label: "One tray per hurricane; dots stand for GPS traces" },
      { mark: "lit", label: "Lamp: the event under study" },
    ],
    caption: "TODO: name the events. Comparing storms separates general motivations from place- and storm-specific ones.",
  });
}
