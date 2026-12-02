// Fig 1 · Disaster management bench: three heavy stations (prepare / respond / recover)
// and one thin row of residents along the front edge — the part we know least about.
import { canvas, plate, k } from "./lib.mjs";

const BASE = { x: -190, y: -60, w: 380, d: 130, r: 8 };
const STATIONS = [-118, 0, 118];
const PL = 64;

export default function build() {
  const c = canvas({
    width: 680, height: 380, azimuth: 34,
    points: [...k.boxCorners(BASE, -14, 0), [-150, -30, 70], [150, 30, 70]],
  });
  const { P, S, L, D, at, step } = c;
  const out = [c.basePlate(BASE)];

  // Station 0 — Prepare: shelter building with stepped roof and a stack of supply crates.
  {
    const x0 = STATIONS[0];
    const pl = { x: x0 - PL / 2, y: -44, w: PL, d: 64, r: 4 };
    const parts = [c.plinth(pl, 0, 6)];
    const hall = { x: x0 - 22, y: -36, w: 34, d: 30, r: 1.5 };
    parts.push(S(k.slabOf(hall, 6, 26, P, 3, 0.5), { tone: "hi" }));
    parts.push(S(k.slabOf(k.insetPlan(hall, -2), 32, 3, P, 3, 0.5), { tone: "hi" }));
    parts.push(S(k.slabOf(k.insetPlan(hall, 6), 35, 6, P, 3, 0.5), { tone: "hi" }));
    parts.push(L(k.sideSeam(hall, 19, P, 3), { tone: "faint" }));
    for (const [i, z] of [6, 13, 6].entries()) {
      const crate = { x: x0 + 16 + (i === 1 ? 2 : 0), y: -30 + (i === 2 ? 14 : 0) + (i === 1 ? 4 : 0), w: 10, d: 10, r: 0.8 };
      if (i === 1) continue;
      parts.push(S(k.slabOf(crate, z, 7, P, 2, 0.3), { tone: "hi" }));
    }
    parts.push(S(k.slabOf({ x: x0 + 17, y: -26, w: 10, d: 10, r: 0.8 }, 13, 7, P, 2, 0.3), { tone: "hi" }));
    parts.push(c.labelPlate({ x: x0 - 26, y: 8, w: 30, d: 10, r: 1 }, 6));
    out.push(step(0, parts));
  }

  // Station 1 — Respond: an evacuation road with a warning-signal mast.
  {
    const x0 = STATIONS[1];
    const pl = { x: x0 - PL / 2, y: -44, w: PL, d: 64, r: 4 };
    const parts = [c.plinth(pl, 0, 6)];
    const road = { x: x0 - 26, y: -14, w: 52, d: 14, r: 1 };
    parts.push(S(k.slabOf(road, 6, 1, P, 3), { tone: "lo", crease: "none" }));
    for (let x = road.x + 4; x < road.x + road.w - 4; x += 8)
      parts.push(L(k.lineOnTop([x, -7], [x + 4, -7], 7, P), { tone: "mid" }));
    parts.push(S(k.slabOf({ x: x0 - 12, y: -12, w: 9, d: 5, r: 1 }, 7, 4, P, 2, 0.3), { tone: "hi" }));
    parts.push(S(k.cylinder(x0 + 14, -30, 4, 6, 2, P, 20), { tone: "mid" }));
    parts.push(S(k.cylinder(x0 + 14, -30, 1.6, 8, 40, P, 16), { tone: "hi", crease: "none" }));
    parts.push(S(k.slabOf({ x: x0 + 8, y: -33, w: 12, d: 6, r: 1 }, 48, 10, P, 3, 0.4), { tone: "hi" }));
    parts.push(S(k.cylinder(x0 + 14, -30, 2.2, 58, 2.6, P, 16), { tone: "hi" }));
    parts.push(c.labelPlate({ x: x0 - 26, y: 8, w: 30, d: 10, r: 1 }, 6));
    out.push(step(1, parts));
  }

  // Station 2 — Recover: a house frame being rebuilt (posts, beams, half a roof deck).
  {
    const x0 = STATIONS[2];
    const pl = { x: x0 - PL / 2, y: -44, w: PL, d: 64, r: 4 };
    const parts = [c.plinth(pl, 0, 6)];
    const deck = { x: x0 - 22, y: -36, w: 36, d: 30, r: 1 };
    parts.push(S(k.slabOf(deck, 6, 3, P, 2, 0.3), { tone: "hi" }));
    const posts = c.byDepth(k.corners(deck, 2.5), (p) => [p[0], p[1]]);
    const back = posts.slice(0, 2), front = posts.slice(2);
    for (const [x, y] of back) parts.push(S(k.slabOf({ x: x - 1.5, y: y - 1.5, w: 3, d: 3, r: 0.3 }, 9, 24, P, 1), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: deck.x, y: deck.y, w: deck.w, d: 3, r: 0.3 }, 33, 3, P, 1), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: deck.x, y: deck.y, w: 3, d: deck.d, r: 0.3 }, 33, 3, P, 1), { tone: "hi" }));
    for (const [x, y] of front) parts.push(S(k.slabOf({ x: x - 1.5, y: y - 1.5, w: 3, d: 3, r: 0.3 }, 9, 24, P, 1), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: deck.x, y: deck.y + deck.d - 3, w: deck.w, d: 3, r: 0.3 }, 33, 3, P, 1), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: deck.x + deck.w - 3, y: deck.y, w: 3, d: deck.d, r: 0.3 }, 33, 3, P, 1), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: deck.x, y: deck.y, w: deck.w * 0.55, d: deck.d, r: 0.3 }, 36, 1.4, P, 1), { tone: "hi" }));
    parts.push(S(k.slabOf({ x: x0 + 18, y: -12, w: 9, d: 6, r: 0.5 }, 6, 2, P, 1), { tone: "mid" }));
    parts.push(S(k.slabOf({ x: x0 + 18, y: -12, w: 9, d: 6, r: 0.5 }, 8, 2, P, 1), { tone: "mid" }));
    parts.push(c.labelPlate({ x: x0 - 26, y: 8, w: 30, d: 10, r: 1 }, 6));
    out.push(step(2, parts));
  }

  // Step 3 — Residents: a faint row of small pegs along the front, the human layer.
  {
    const pegs = [];
    for (let x = -168; x <= 168; x += 14) pegs.push([x, 36 + ((x / 14) % 2 ? 4 : 0)]);
    const parts = [];
    for (const [x, y] of c.byDepth(pegs, (p) => [p[0], p[1]])) {
      parts.push(S(k.cylinder(x, y, 2.6, 0, 6, P, 18), { tone: "lo" }));
      parts.push(S(k.cylinder(x, y, 1.8, 6, 3, P, 18), { tone: "lo" }));
    }
    out.push(step(3, parts));
  }

  return plate({
    fig: "Fig 1",
    title: "Disaster management bench",
    hint: "Hover a station",
    svg: c.svg("Three stations for prepare, respond and recover, and a row of residents", out.join("")),
    steps: [
      { label: "Prepare", readout: "prepare · forecasts, zones, shelters" },
      { label: "Respond", readout: "respond · orders, routes, traffic" },
      { label: "Recover", readout: "recover · aid, rebuilding funds" },
      { label: "People", readout: "people · how well do we know them?" },
    ],
    keys: [
      { mark: "raised", label: "Three stations: what managers already build" },
      { mark: "dim", label: "Front row: the residents those systems are for" },
    ],
    caption:
      "TODO: replace with your own caption. Hurricane management invests heavily in each phase; the people the systems are designed for remain the least understood part of the bench.",
  });
}
