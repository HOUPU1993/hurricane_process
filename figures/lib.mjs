// Shared helpers for all figures. Built on the Anatomy kit (kit/iso-kit.mjs, MIT).
import * as k from "../kit/iso-kit.mjs";

export { k };

// Create a drawing context: projection plus short-hand painters.
export function canvas({ width = 640, height = 380, points, azimuth = 40, pad = 28 }) {
  const P = k.fitProjection(points, width, height, { pad, azimuth });
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const D = (pts, style) => k.dotsSvg(pts, style);
  const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
  const byDepth = (items, key = (p) => p) =>
    [...items].sort((a, b) => depth(...key(a)) - depth(...key(b)));
  const halo = (plan, z, h, blur) =>
    `<path class="iso-halo" d="${k.haloOf(plan, z, h, P)}"${blur ? ` style="filter:blur(${blur}px)"` : ""}/>`;
  const step = (i, children, extra = {}) => k.groupSvg(children, { "data-step": i, ...extra });
  const only = (i, children) => k.groupSvg(children, { "data-only": i });
  const svg = (label, body) => k.figureSvg({ width, height, label, body });

  // Heavy base plate on four feet, with groove, corner screws and an optional ruler strip.
  function basePlate(plan, { h = 10, foot = 4, ruler = true } = {}) {
    const out = [halo(plan, -h - foot, h)];
    for (const [x, y] of byDepth(k.corners(plan, 18), (p) => [p[0], p[1]])) {
      out.push(S(k.cylinder(x, y, 6, -h - foot, 1.4, P, 24), { tone: "lo" }));
      out.push(S(k.cylinder(x, y, 4.6, -h - foot + 1.4, foot - 1.4, P, 24), { tone: "mid" }));
    }
    out.push(S(k.slabOf(plan, -h, h, P, 8, 1.4), { tone: "mid" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 5), 0, P), { tone: "lo" }));
    const screws = k.corners(plan, 10);
    out.push(L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }));
    out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
    if (ruler) out.push(rulerStrip({ x: plan.x + 18, y: plan.y + plan.d - 14, w: plan.w - 36, d: 6, r: 1 }));
    return out.join("");
  }

  function rulerStrip(strip) {
    const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.6, 0.6, [1.8, 3.4], P);
    return [
      S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }),
      L(t.minor, { tone: "lo" }),
      L(t.major, { tone: "mid" }),
      D([at([strip.x + 2, strip.y + strip.d / 2, 0.6]), at([strip.x + strip.w - 2, strip.y + strip.d / 2, 0.6])], { size: 0.45 }),
    ].join("");
  }

  // Small label plate with three printed rule lines and two screws.
  function labelPlate(plan, z = 0) {
    const y0 = plan.y + plan.d * 0.3;
    const gap = plan.d * 0.2;
    const lines = [0.75, 0.55, 0.4].map((share, i) =>
      L(k.lineOnTop([plan.x + 4, y0 + gap * i], [plan.x + 4 + (plan.w - 8) * share, y0 + gap * i], z + 0.8, P), { tone: "lo", free: true }),
    );
    return [
      S(k.slabOf(plan, z, 0.8, P, 4), { tone: "lo", crease: "none" }),
      L(k.planOutline(k.insetPlan(plan, 1.4), z + 0.8, P, 3), { tone: "faint" }),
      ...lines,
      D([at([plan.x + plan.w - 3, plan.y + 3, z + 0.8]), at([plan.x + plan.w - 3, plan.y + plan.d - 3, z + 0.8])], { size: 0.4 }),
    ].join("");
  }

  // Raised plinth (pedestal) with a top groove.
  function plinth(plan, z, h, tone = "mid") {
    return [
      S(k.slabOf(plan, z, h, P, 6, 0.8), { tone }),
      L(k.planOutline(k.insetPlan(plan, 3), z + h, P), { tone: "faint" }),
    ].join("");
  }

  return { P, at, S, L, D, depth, byDepth, halo, step, only, svg, basePlate, rulerStrip, labelPlate, plinth, width, height };
}

// Wrap an SVG in an Anatomy plate. `steps` drives the hover/tour behaviour in assets/site.js.
export function plate({ fig, title, hint, steps = [], keys = [], caption, svg }) {
  const readouts = JSON.stringify(steps.map((s) => s.readout));
  const labels = JSON.stringify(steps.map((s) => s.label));
  const body = `<div class="iso-stage" tabindex="0" data-readouts='${esc(readouts)}' data-labels='${esc(labels)}' aria-label="${esc(title)}: hover or use arrow keys">${svg}</div>`;
  return k.plateHtml({ fig, title, hint, readout: steps[0]?.readout ?? "", keys, caption, body });
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
