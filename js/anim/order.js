// 02 · Agent sketch of a mandatory order: households in the zone leave early, leave late,
// or stay for different reasons. Each bullet lights one group. Illustrative shares.
ANIM.order = (ctx, api) => {
  const TYPES = [
    { share: 0.14, color: C.red, stay: true },     // cannot leave
    { share: 0.12, color: C.violet, stay: true },  // do not trust
    { share: 0.14, color: C.teal, stay: true },    // weak signal
    { share: 0.15, color: C.amber, late: true },   // leave late
    { share: 0.45, color: C.ink },                 // leave early
  ];
  const R = U.rng(21);
  const H = [];
  for (let i = 0; i < 300; i++) {
    let r = R(), k = 0;
    while (r > TYPES[k].share) { r -= TYPES[k].share; k++; }
    const dep = TYPES[k].stay ? 2 : TYPES[k].late ? 0.62 + R() * 0.22 : 0.14 + R() * 0.36;
    H.push({ u: R(), v: R(), k, dep, sp: 0.18 + R() * 0.12 });
  }
  const CYCLE = 14, ORDER = 0.1, LANDFALL = 0.58;
  let lit = 0;

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const tc = (api.enterT / CYCLE) % 1;
      lit = U.follow(lit, 1, dt, 0.3);
      const Z = { x: w * 0.2, y: h * 0.2, w: w * 0.36, h: h * 0.66 };
      const road = [[Z.x + Z.w, Z.y + Z.h * 0.5], [w * 0.75, Z.y + Z.h * 0.42], [w * 0.97, Z.y + Z.h * 0.36]];
      const coast = (y) => w * 0.13 + Math.sin(y / h * 7) * w * 0.015;

      // water (faint swell lines) + coast
      for (let y = 10; y < h; y += 14) {
        ctx.strokeStyle = U.rgba(C.blue, 0.08 + 0.04 * Math.sin(t + y * 0.05)); ctx.beginPath();
        for (let x = 0; x < coast(y) - 6; x += 6) { const yy = y + Math.sin(x * 0.08 + t * 1.2 + y) * 2; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
        ctx.stroke();
      }
      ctx.strokeStyle = "#2a2e35"; ctx.beginPath();
      for (let y = 0; y <= h; y += 8) y ? ctx.lineTo(coast(y), y) : ctx.moveTo(coast(y), y);
      ctx.stroke();
      U.text(ctx, "GULF", w * 0.03, h * 0.5, { color: C.faint, size: 10 });

      // road
      ctx.strokeStyle = "#1e2228"; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(...road[0]); ctx.quadraticCurveTo(...road[1], ...road[2]); ctx.stroke(); ctx.lineWidth = 1;
      U.text(ctx, "inland →", road[2][0], road[2][1] - 14, { color: C.faint, size: 10, align: "right" });

      // zone
      ctx.setLineDash([4, 4]); ctx.strokeStyle = U.rgba(C.amber, 0.6);
      ctx.beginPath(); ctx.roundRect(Z.x, Z.y, Z.w, Z.h, 14); ctx.stroke(); ctx.setLineDash([]);
      U.text(ctx, "MANDATORY EVACUATION ZONE", Z.x, Z.y - 10, { color: U.rgba(C.amber, 0.8), size: 10 });
      // order pulse
      const sinceOrder = tc - ORDER;
      if (sinceOrder > 0 && sinceOrder < 0.12) {
        for (let k = 0; k < 3; k++) {
          const r = (sinceOrder / 0.12 + k * 0.25) % 1;
          ctx.strokeStyle = U.rgba(C.amber, 0.5 * (1 - r)); ctx.beginPath();
          ctx.arc(Z.x + Z.w / 2, Z.y + Z.h / 2, 20 + r * Z.w * 0.7, 0, Math.PI * 2); ctx.stroke();
        }
      }
      // storm crossing at landfall
      const st = (tc - LANDFALL + 0.12) / 0.3;
      if (st > 0 && st < 1) {
        const sx = U.lerp(-40, w * 0.7, st), sy = h * 0.5;
        for (let k = 0; k < 70; k++) {
          const a = k * 0.5 - t * 3, r = 4 + k * 0.9;
          ctx.fillStyle = U.rgba(C.mute, 0.6 * (1 - k / 70)); ctx.fillRect(sx + Math.cos(a) * r, sy + Math.sin(a) * r, 1.6, 1.6);
        }
      }

      // households
      const counts = [0, 0, 0];
      for (const p of H) {
        const hx = Z.x + 12 + p.u * (Z.w - 24), hy = Z.y + 12 + p.v * (Z.h - 24);
        const T = TYPES[p.k], on = p.k === step || (step === 3 && p.k === 3);
        let x = hx, y = hy, gone = false;
        const q = (tc - p.dep) / p.sp;
        if (q > 0) {
          gone = q >= 1;
          if (!gone) {
            const a = U.clamp(q * 2), b = U.clamp(q * 2 - 1);
            const ex = U.lerp(hx, road[0][0], U.smooth(a)), ey = U.lerp(hy, road[0][1], U.smooth(a));
            const r = U.quad(road[0], road[1], road[2], b);
            x = b > 0 ? r[0] : ex; y = b > 0 ? r[1] : ey;
          }
        }
        if (T.stay) counts[2]++; else if (q > 0) counts[tc < LANDFALL ? 0 : p.dep < LANDFALL ? 0 : 1]++;
        if (gone) continue;
        const moving = q > 0;
        ctx.fillStyle = on ? T.color : moving ? U.rgba(C.ink, 0.55) : "#3a3f48";
        const r = on ? 3.4 : 2.2;
        ctx.beginPath(); ctx.arc(x, y, r / 1.4, 0, Math.PI * 2); ctx.fill();
        if (on && T.stay) { ctx.strokeStyle = U.rgba(T.color, 0.35); ctx.beginPath(); ctx.arc(x, y, 6 + Math.sin(t * 3 + p.u * 9) * 1.5, 0, Math.PI * 2); ctx.stroke(); }
      }

      // clock
      const cx0 = w * 0.6, cx1 = w * 0.97, cy = h * 0.08;
      ctx.fillStyle = "#1a1d22"; ctx.fillRect(cx0, cy - 1, cx1 - cx0, 2);
      [[ORDER, "order", C.amber], [LANDFALL, "landfall", C.red]].forEach(([u, l, c]) => {
        const x = U.lerp(cx0, cx1, u); ctx.fillStyle = c; ctx.fillRect(x - 1, cy - 6, 2, 12);
        U.text(ctx, l, x, cy + 20, { color: C.faint, size: 10, align: "center" });
      });
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(U.lerp(cx0, cx1, tc), cy, 4, 0, Math.PI * 2); ctx.fill();
      const n = H.length, pct = (v) => `${Math.round((v / n) * 100)}%`;
      const rows = [["left before landfall", pct(counts[0]), C.ink], ["left after landfall", pct(counts[1]), C.amber], ["stayed", pct(counts[2]), C.red]];
      rows.forEach(([l, v, c], i) => {
        U.text(ctx, v, w * 0.97, h * 0.62 + i * 26, { color: c, size: 18, align: "right", sans: true, weight: 600 });
        U.text(ctx, l, w * 0.97 - 60, h * 0.62 + i * 26, { color: C.faint, size: 10.5, align: "right" });
      });
      U.text(ctx, "illustrative shares", w * 0.97, h * 0.62 + 3 * 26, { color: C.faint, size: 9.5, align: "right" });
    },
  };
};
