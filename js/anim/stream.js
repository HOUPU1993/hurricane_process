// 06 · Streamgraph of motivation weights across the evacuation timeline (illustrative).
// Bullet 1 lights layers that change by phase, bullet 2 the persistent one,
// bullet 3 draws compete / reinforce links between layers.
ANIM.stream = (ctx, api) => {
  const bump = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  const L = [
    { name: "Experience", color: C.teal, f: (x) => 0.12 + 0.5 * (1 - x) * (1 - x), varying: true },
    { name: "Social", color: C.amber, f: (x) => 0.1 + 0.55 * bump(x, 0.26, 0.1), varying: true },
    { name: "Attachment", color: C.violet, f: () => 0.4, varying: false },
    { name: "Risk", color: C.red, f: (x) => 0.15 + 0.8 * bump(x, 0.4, 0.08) + 0.35 * bump(x, 0.72, 0.14), varying: true },
    { name: "Constraints", color: C.blue, f: (x) => 0.1 + 0.45 * bump(x, 0.56, 0.1), varying: true },
  ];
  const PH = [[0, 0.33, "BEFORE"], [0.33, 0.47, "DURING"], [0.47, 1, "AFTER"]];
  const LINKS = [
    { a: 0, b: 1, x: 0.24, kind: "compete", color: C.red },
    { a: 1, b: 3, x: 0.38, kind: "reinforce", color: C.teal },
    { a: 2, b: 3, x: 0.7, kind: "compete", color: C.red },
  ];
  const lit = L.map(() => 0);
  let links = 0;
  const N = 140;

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const x0 = w * 0.04, x1 = w * 0.84, yc = h * 0.5, H = h * 0.28;
      L.forEach((l, i) => (lit[i] = U.follow(lit[i], step === 0 ? (l.varying ? 1 : 0) : step === 1 ? (l.varying ? 0 : 1) : 0.6, dt, 0.3)));
      links = U.follow(links, step === 2 ? 1 : 0, dt, 0.3);
      const reveal = U.clamp(api.enterT / 1.6);
      const play = (t * 0.07) % 1;

      // stacked values
      const cols = [];
      for (let i = 0; i <= N; i++) {
        const x = i / N, v = L.map((l) => l.f(x)), sum = v.reduce((a, b) => a + b, 0);
        let y = -sum / 2; const ys = [];
        for (const k of v) { ys.push([y, y + k]); y += k; }
        cols.push(ys);
      }
      const X = (i) => U.lerp(x0, x1, i / N), Y = (v) => yc + v * H;

      // phase bands
      PH.forEach(([a, b, name]) => {
        const xa = U.lerp(x0, x1, a), xb = U.lerp(x0, x1, b);
        ctx.strokeStyle = "#1e2228"; ctx.beginPath(); ctx.moveTo(xa, h * 0.1); ctx.lineTo(xa, h * 0.9); ctx.stroke();
        const on = play >= a && play < b;
        U.text(ctx, name, (xa + xb) / 2, h * 0.1, { color: on ? C.ink : C.faint, size: 10.5, align: "center" });
      });
      U.text(ctx, "landfall", U.lerp(x0, x1, 0.33) + 4, h * 0.9, { color: C.faint, size: 10 });

      // layers
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x0 + (x1 - x0) * reveal, h); ctx.clip();
      L.forEach((l, k) => {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) ctx.lineTo(X(i), Y(cols[i][k][0]));
        for (let i = N; i >= 0; i--) ctx.lineTo(X(i), Y(cols[i][k][1]));
        ctx.closePath();
        ctx.fillStyle = U.rgba(l.color, 0.12 + lit[k] * 0.55); ctx.fill();
        ctx.strokeStyle = U.rgba(l.color, 0.2 + lit[k] * 0.6); ctx.stroke();
      });
      ctx.restore();

      // playhead + dominant readout
      const pi = Math.round(play * N), px = X(pi);
      ctx.strokeStyle = U.rgba(C.ink, 0.6); ctx.beginPath(); ctx.moveTo(px, h * 0.14); ctx.lineTo(px, h * 0.86); ctx.stroke();
      const vals = L.map((l) => l.f(play)), top = vals.indexOf(Math.max(...vals));
      U.text(ctx, `t=${play.toFixed(2)} · lead: ${L[top].name}`, px + 6, h * 0.86, { color: L[top].color, size: 10.5 });

      // layer labels on the right
      L.forEach((l, k) => {
        const m = (cols[N][k][0] + cols[N][k][1]) / 2;
        U.text(ctx, l.name, x1 + 10, Y(m), { color: lit[k] > 0.5 ? l.color : C.faint, size: 11, base: "middle" });
      });

      // interaction links
      if (links > 0.02) {
        ctx.globalAlpha = links;
        LINKS.forEach((k) => {
          const i = Math.round(k.x * N), xa = X(i);
          const ya = Y((cols[i][k.a][0] + cols[i][k.a][1]) / 2), yb = Y((cols[i][k.b][0] + cols[i][k.b][1]) / 2);
          const bend = 34;
          ctx.strokeStyle = k.color; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(xa, ya); ctx.quadraticCurveTo(xa + bend, (ya + yb) / 2, xa, yb); ctx.stroke(); ctx.lineWidth = 1;
          [ya, yb].forEach((y) => { ctx.fillStyle = k.color; ctx.beginPath(); ctx.arc(xa, y, 3, 0, Math.PI * 2); ctx.fill(); });
          const q = U.quad([xa, ya], [xa + bend, (ya + yb) / 2], [xa, yb], (t * 0.8) % 1);
          ctx.fillStyle = C.ink; ctx.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3);
          U.pill(ctx, k.kind, xa + bend + 6, (ya + yb) / 2, { color: k.color, border: k.color, size: 10, align: "left" });
        });
        ctx.globalAlpha = 1;
      }
    },
  };
};
