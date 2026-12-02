// Fig 7 · One desk, three tools: a phone for the public, a monitor for professionals,
// and a map table for disaster managers.
import { canvas, plate, k } from "./lib.mjs";

const BASE = { x: -190, y: -70, w: 380, d: 140, r: 8 };

export default function build() {
  const c = canvas({ width: 680, height: 380, azimuth: 38, points: [...k.boxCorners(BASE, -14, 0), [0, -30, 80]] });
  const { P, S, L, D, at, step } = c;
  const out = [c.basePlate(BASE)];

  // 0 · Phone, lying flat, with an app grid and a home bar
  {
    const x0 = -125, y0 = -10;
    const ph = { x: x0 - 13, y: y0 - 24, w: 26, d: 48, r: 4 };
    const scr = k.insetPlan(ph, 2);
    const parts = [
      c.halo(ph, 0, 3, 4),
      S(k.slabOf(ph, 0, 3, P, 4, 0.5), { tone: "hi" }),
      L(k.planOutline(scr, 3, P, 4), { tone: "mid" }),
    ];
    for (let r = 0; r < 4; r++)
      for (let q = 0; q < 3; q++) {
        const cell = { x: scr.x + 3 + q * 7, y: scr.y + 5 + r * 7, w: 4.6, d: 4.6, r: 1 };
        parts.push(L(k.planOutline(cell, 3, P, 2), { tone: "lo" }));
      }
    parts.push(L(k.lineOnTop([x0 - 5, ph.y + ph.d - 4], [x0 + 5, ph.y + ph.d - 4], 3, P), { tone: "mid" }));
    out.push(step(0, parts));
  }

  // 1 · Monitor on a stand, screen facing +y, with a small bar chart on the screen
  {
    const x0 = -5, y0 = -36;
    const sz = 22, sh = 46, sw = 90;
    const parts = [
      S(k.slabOf({ x: x0 - 18, y: y0 - 10, w: 36, d: 22, r: 3 }, 0, 2.4, P, 3, 0.4), { tone: "mid" }),
      S(k.slabOf({ x: x0 - 4, y: y0 - 6, w: 8, d: 4, r: 1 }, 2.4, sz, P, 2), { tone: "mid" }),
      S(k.slabOf({ x: x0 - sw / 2, y: y0 - 2, w: sw, d: 4, r: 1 }, sz, sh, P, 2, 0.4), { tone: "hi" }),
    ];
    const fy = y0 + 2;
    // screen bezel on the front face
    const corner = [[x0 - sw / 2 + 3, fy, sz + 3], [x0 + sw / 2 - 3, fy, sz + 3], [x0 + sw / 2 - 3, fy, sz + sh - 3], [x0 - sw / 2 + 3, fy, sz + sh - 3]];
    parts.push(L(k.pathOf(corner.map((p) => at(p)), true), { tone: "mid" }));
    // bars
    [0.35, 0.6, 0.45, 0.8, 0.55, 0.7].forEach((v, i) => {
      const bx = x0 - sw / 2 + 12 + i * 12;
      parts.push(L(k.segment([bx, fy, sz + 7], [bx, fy, sz + 7 + v * (sh - 16)], P), { tone: "hi" }));
      parts.push(L(k.segment([bx + 3, fy, sz + 7], [bx + 3, fy, sz + 7 + v * (sh - 16)], P), { tone: "hi" }));
    });
    parts.push(L(k.segment([x0 - sw / 2 + 8, fy, sz + 7], [x0 + sw / 2 - 8, fy, sz + 7], P), { tone: "mid" }));
    out.push(step(1, parts));
  }

  // 2 · Map table with a grid, three zone outlines and pins
  {
    const x0 = 120, y0 = -5;
    const tb = { x: x0 - 42, y: y0 - 36, w: 84, d: 72, r: 3 };
    const parts = [];
    for (const [x, y] of c.byDepth(k.corners(tb, 6), (p) => [p[0], p[1]]))
      parts.push(S(k.slabOf({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.6 }, 0, 18, P, 2), { tone: "mid" }));
    parts.push(S(k.slabOf(tb, 18, 3, P, 3, 0.5), { tone: "hi" }));
    for (let x = tb.x + 12; x < tb.x + tb.w; x += 12) parts.push(L(k.lineOnTop([x, tb.y], [x, tb.y + tb.d], 21, P), { tone: "faint" }));
    for (let y = tb.y + 12; y < tb.y + tb.d; y += 12) parts.push(L(k.lineOnTop([tb.x, y], [tb.x + tb.w, y], 21, P), { tone: "faint" }));
    parts.push(L(k.planOutline({ x: tb.x + 8, y: tb.y + 8, w: 34, d: 26, r: 6 }, 21, P, 4), { tone: "mid" }));
    parts.push(L(k.planOutline({ x: tb.x + 40, y: tb.y + 30, w: 34, d: 32, r: 8 }, 21, P, 4), { tone: "mid" }));
    for (const [px, py] of c.byDepth([[tb.x + 24, tb.y + 20], [tb.x + 58, tb.y + 44], [tb.x + 30, tb.y + 52]], (p) => [p[0], p[1]])) {
      parts.push(S(k.cylinder(px, py, 0.8, 21, 8, P, 10), { tone: "hi", crease: "none" }));
      parts.push(S(k.cylinder(px, py, 2.2, 29, 2.2, P, 16), { tone: "hi" }));
    }
    out.push(step(2, parts));
  }

  return plate({
    fig: "Fig 7",
    title: "Three tools, three audiences",
    hint: "Hover a tool",
    svg: c.svg("A desk with a phone, a monitor and a map table", out.join("")),
    steps: [
      { label: "Public", readout: "public · before, during, after" },
      { label: "Professionals", readout: "professionals · motivation knowledge platform" },
      { label: "Managers", readout: "managers · behavior-informed decision support" },
    ],
    keys: [{ mark: "raised", label: "Phone · monitor · map table" }],
    caption: "Each application draws on the same research findings, shaped for a different user.",
  });
}
