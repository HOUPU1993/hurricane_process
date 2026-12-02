// Fig 3 · A beam balance. Hazard, exposure and vulnerability load one pan and the
// classic model reads "leave". Add the motivation weight to the other pan and it tips to "stay".
import { canvas, plate, k } from "./lib.mjs";

const BASE = { x: -125, y: -45, w: 250, d: 90, r: 8 };
const ARM = 80, PIVOT = 92, TILT = 12, PAN_DROP = 46, PAN_R = 22;

export default function build() {
  const c = canvas({
    width: 640, height: 400, azimuth: 62,
    points: [...k.boxCorners(BASE, -14, 0), [0, 0, PIVOT + 10], [-ARM - PAN_R, 0, 30], [ARM + PAN_R, 0, 30]],
  });
  const { P, S, L, D, at } = c;
  const out = [c.basePlate(BASE)];

  // Projected box between two 3D points (a tilted beam). Draws top, front and end faces.
  function bar(a, b, w, t, tone = "mid") {
    const hw = w / 2;
    const pt = (p, dy, dz) => at([p[0], p[1] + dy, p[2] + dz]);
    const A = [pt(a, -hw, 0), pt(b, -hw, 0), pt(b, hw, 0), pt(a, hw, 0)];
    const B = [pt(a, -hw, -t), pt(b, -hw, -t), pt(b, hw, -t), pt(a, hw, -t)];
    const poly = (ps) => "M" + ps.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
    const top = poly(A), front = poly([A[3], A[2], B[2], B[3]]), end = poly([A[1], A[2], B[2], B[1]]);
    const outline = poly([A[0], A[1], B[1], B[2], B[3], A[3]]);
    return `<g class="iso-solid"><path class="iso-fill" d="${outline}"/><path class="iso-shade" data-shade="1" d="${front}"/><path class="iso-shade" data-shade="3" d="${end}"/><path class="iso-top" d="${top}"/><path class="iso-line iso-crease" data-tone="faint" d="${poly([A[3], A[2]])}M${A[2].join(" ")}L${B[2].join(" ")}"/><path class="iso-line iso-edge" data-tone="${tone}" d="${outline}"/></g>`;
  }

  // One hanging pan with three hangers and whatever sits on it.
  function pan(x, top, load) {
    const z = top - PAN_DROP;
    const rim = [0, 120, 240].map((deg) => [x + PAN_R * 0.9 * Math.cos((deg * Math.PI) / 180), PAN_R * 0.9 * Math.sin((deg * Math.PI) / 180)]);
    const hook = [x, 0, top - 4];
    const backs = rim.filter(([, y]) => y < 0.1 && y > -PAN_R), fronts = rim.filter((p) => !backs.includes(p));
    const hang = (list) => list.map(([hx, hy]) => L(k.segment(hook, [hx, hy, z + 2.5], P), { tone: "mid" })).join("");
    return [
      hang(backs),
      S(k.cylinder(x, 0, PAN_R, z, 2.5, P, 40, 0.4), { tone: "mid" }),
      L(k.ring(x, 0, PAN_R - 3, z + 2.5, P, 40), { tone: "faint" }),
      load(z + 2.5),
      hang(fronts),
      S(k.cylinder(hook[0], 0, 1.6, top - 5, 3, P, 14), { tone: "mid" }),
    ].join("");
  }

  const hev = (z) =>
    c.byDepth([[-ARM - 9, -6, 9], [-ARM + 6, -8, 7], [-ARM - 2, 8, 6]], (p) => [p[0], p[1]])
      .map(([x, y, s]) => S(k.slabOf({ x: x - s / 2, y: y - s / 2, w: s, d: s, r: 0.6 }, z, s, P, 2, 0.4), { tone: "hi" }))
      .join("");
  const motive = (z) =>
    [
      S(k.cylinder(ARM, 0, 10, z, 14, P, 32, 0.6), { tone: "hi", lit: true }),
      S(k.cylinder(ARM, 0, 3, z + 14, 3, P, 18), { tone: "hi", lit: true }),
      S(k.cylinder(ARM, 0, 4.4, z + 17, 2, P, 18), { tone: "hi", lit: true }),
    ].join("");
  const empty = () => "";

  // Pillar and pivot (static).
  const pillar = [
    S(k.cylinder(0, 0, 14, 0, 4, P, 36, 0.6), { tone: "mid" }),
    S(k.cylinder(0, 0, 4.5, 4, PIVOT - 10, P, 24), { tone: "mid", crease: "none" }),
    L([30, 60].map((z) => k.sideArc(0, 0, 4.5, z, P, 16)).join(""), { tone: "faint" }),
    S(k.slabOf({ x: -6, y: -6, w: 12, d: 12, r: 1.5 }, PIVOT - 6, 4, P, 3, 0.4), { tone: "mid" }),
  ].join("");

  // Two poses of the beam assembly; site.js shows the one for the active step.
  function pose(dz, leftLoad, rightLoad) {
    const lt = PIVOT + dz, rt = PIVOT - dz;
    return [
      pan(-ARM, lt, leftLoad),
      pillar,
      bar([-ARM - 6, 0, lt + 1], [ARM + 6, 0, rt + 1], 6, 4),
      S(k.cylinder(0, 0, 2.6, PIVOT - 2, 4, P, 16), { tone: "hi" }),
      S(k.slabOf({ x: -1, y: -1, w: 2, d: 2, r: 0.3 }, PIVOT + 1, 12, P, 1), { tone: "hi", lit: true }),
      pan(ARM, rt, rightLoad),
    ].join("");
  }
  out.push(c.only(0, pose(-TILT, hev, empty)));
  out.push(c.only(1, pose(TILT, hev, motive)));

  return plate({
    fig: "Fig 3",
    title: "Risk vs motivation balance",
    hint: "Use the buttons below",
    svg: c.svg("A beam balance weighing hazard, exposure and vulnerability against motivation", out.join("")),
    steps: [
      { label: "H × E × V", readout: "risk only · model reads: leave" },
      { label: "+ Motivation", readout: "risk + motivation · household stays" },
    ],
    keys: [
      { mark: "raised", label: "Hazard, exposure, vulnerability: what current models weigh" },
      { mark: "lit", label: "Motivation: the weight that is rarely measured" },
    ],
    caption: "TODO: refine wording. The balance is a metaphor, not a model result.",
  });
}
