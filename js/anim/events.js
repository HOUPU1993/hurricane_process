// 09 · Hurricane Ian's best track on the Florida base map, then placeholder events,
// then a cross-event comparison grid (illustrative values).
ANIM.events = (ctx, api) => {
  const G = window.GEO;
  const land = G.land.map((d) => new Path2D(d));
  const cat = (kt) => (kt < 34 ? "#7f8794" : kt < 64 ? "#7fb0e0" : kt < 83 ? "#fde7a0" : kt < 96 ? "#f8c26b" : kt < 113 ? "#f2994a" : kt < 137 ? "#e8743b" : "#d94848");
  // TODO: replace with real tracks of the other events (map units of the 452 × 550 view).
  const OTHER = [
    [[60, 520], [70, 420], [95, 330], [120, 240], [150, 150]],
    [[300, 540], [250, 470], [190, 400], [140, 320], [110, 230]],
    [[420, 500], [380, 400], [330, 300], [270, 200], [230, 100]],
    [[30, 300], [70, 260], [110, 210], [140, 160], [170, 110]],
  ];
  const FAMS = ["Attach.", "Risk", "Social", "Exper.", "Constr."];
  const EV = ["Ian 2022", "Event 2", "Event 3", "Event 4", "Event 5"];
  const R = U.rng(17);
  const general = [1, 1, 0, 0, 0]; // families assumed similar across events in this sketch
  const grid = EV.map(() => FAMS.map((_, j) => (general[j] ? 0.6 + R() * 0.15 : 0.15 + R() * 0.75)));
  let others = 0, cmp = 0;

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      others = U.follow(others, step >= 1 ? 1 : 0, dt, 0.4);
      cmp = U.follow(cmp, step >= 2 ? 1 : 0, dt, 0.4);
      const mapW = w * 0.58, k = Math.min(mapW / G.view[0], (h * 0.92) / G.view[1]);
      const ox = 8, oy = (h - G.view[1] * k) / 2;
      const M = ([x, y]) => [ox + x * k, oy + y * k];

      ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
      ctx.fillStyle = "#14171b"; ctx.strokeStyle = "#2a2e35"; ctx.lineWidth = 0.6 / k * 1.2;
      land.forEach((p) => { ctx.fill(p); ctx.stroke(p); });
      const [sx, sy, sw, sh] = G.study;
      ctx.setLineDash([3, 2]); ctx.strokeStyle = C.amber; ctx.lineWidth = 1 / k; ctx.strokeRect(sx, sy, sw, sh); ctx.setLineDash([]);
      ctx.restore();

      // other events (placeholders)
      if (others > 0.02) {
        ctx.globalAlpha = others * (step === 1 ? 1 : 0.5);
        OTHER.forEach((tr, i) => {
          ctx.setLineDash([4, 4]); ctx.strokeStyle = C.mute; ctx.lineWidth = 1.4;
          ctx.beginPath(); tr.forEach((p, j) => (j ? ctx.lineTo(...M(p)) : ctx.moveTo(...M(p)))); ctx.stroke(); ctx.setLineDash([]);
          const e = M(tr[tr.length - 1]);
          U.text(ctx, `${EV[i + 1]} · TBD`, e[0] + 6, e[1], { color: C.mute, size: 10 });
        });
        ctx.globalAlpha = 1;
      }

      // Ian track, animated
      const P = G.ian, T0 = P[0][0], T1 = P[P.length - 1][0];
      const hh = T0 + ((t * 0.08) % 1.15) * (T1 - T0);
      const ianA = step === 0 ? 1 : 0.55;
      ctx.globalAlpha = ianA; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      for (let i = 1; i < P.length; i++) {
        if (P[i - 1][0] > hh) break;
        const a = M([P[i - 1][1], P[i - 1][2]]);
        const f = U.clamp((hh - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
        const b = M([U.lerp(P[i - 1][1], P[i][1], f), U.lerp(P[i - 1][2], P[i][2], f)]);
        ctx.strokeStyle = cat(P[i][3]); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
      }
      const j = P.findIndex((q) => q[0] > hh);
      if (j > 0) {
        const a = P[j - 1], b = P[j], f = (hh - a[0]) / (b[0] - a[0]);
        const [ex, ey] = M([U.lerp(a[1], b[1], f), U.lerp(a[2], b[2], f)]), kt = U.lerp(a[3], b[3], f);
        ctx.fillStyle = cat(kt); ctx.beginPath(); ctx.arc(ex, ey, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = cat(kt); ctx.beginPath(); ctx.arc(ex, ey, 8 + 3 * Math.sin(t * 5), 0, Math.PI * 2); ctx.stroke();
        U.text(ctx, `Ian · ${Math.round((kt * 1.15078) / 5) * 5} mph`, ex + 12, ey + 4, { color: C.ink, size: 10.5 });
      }
      ctx.globalAlpha = 1;

      // comparison grid
      const gx = w * 0.64, gy = h * 0.3, cw = Math.min(46, (w * 0.34) / FAMS.length), rh = 30;
      ctx.globalAlpha = 0.15 + cmp * 0.85;
      U.text(ctx, "MOTIVATION WEIGHT BY EVENT", gx, gy - 34, { color: C.faint, size: 10 });
      FAMS.forEach((f, c) => U.text(ctx, f, gx + 70 + c * cw + cw / 2, gy - 12, { color: general[c] && cmp > 0.5 ? C.ink : C.faint, size: 9.5, align: "center" }));
      EV.forEach((e, r) => {
        U.text(ctx, e, gx, gy + r * rh + 4, { color: r === 0 ? C.amber : C.mute, size: 10 });
        grid[r].forEach((v, c) => {
          const x = gx + 70 + c * cw + cw / 2, y = gy + r * rh;
          const col = general[c] ? C.teal : C.violet;
          ctx.fillStyle = U.rgba(col, 0.25 + v * 0.6);
          ctx.beginPath(); ctx.arc(x, y, 3 + v * 8 * (0.6 + 0.4 * cmp), 0, Math.PI * 2); ctx.fill();
        });
      });
      if (cmp > 0.5) {
        U.text(ctx, "● similar across storms → general", gx, gy + EV.length * rh + 10, { color: C.teal, size: 10 });
        U.text(ctx, "● varies by storm → place-specific", gx, gy + EV.length * rh + 26, { color: C.violet, size: 10 });
        U.text(ctx, "illustrative", gx, gy + EV.length * rh + 42, { color: C.faint, size: 9.5 });
      }
      ctx.globalAlpha = 1;
    },
  };
};
