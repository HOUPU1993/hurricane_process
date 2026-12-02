// 10 · Research findings flow from one core into three tools: a phone (public),
// a knowledge dashboard (professionals) and a decision map (managers).
ANIM.tools = (ctx, api) => {
  const FAM = [C.violet, C.red, C.amber, C.teal, C.blue];
  const T = [
    { color: C.amber, kind: "phone", chips: ["before · training, family plan", "during · routes, shelters, carpool", "after · home check, aid"] },
    { color: C.violet, kind: "dash", chips: ["cross-event patterns", "behavior differences", "links to policy"] },
    { color: C.teal, kind: "map", chips: ["targeted messages", "interventions", "resource allocation"] },
  ];
  const lit = [0, 0, 0];
  const parts = [];

  function phone(x, y, c, a, t) {
    const W = 50, H = 92;
    ctx.strokeStyle = a > 0.3 ? c : "#3a3f48"; ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.roundRect(x - W / 2, y - H / 2, W, H, 9); ctx.fill(); ctx.stroke();
    const tab = Math.floor(t / 1.6) % 3;
    ["B", "D", "A"].forEach((s, i) => U.text(ctx, s, x - 14 + i * 14, y - H / 2 + 14, { color: i === tab && a > 0.3 ? c : C.faint, size: 9, align: "center" }));
    ctx.strokeStyle = U.rgba(a > 0.3 ? c : C.mute, 0.7); ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const yy = y + 34 - i * 5.5, xx = x - 12 + Math.sin(i * 0.9 + tab) * 9; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
    ctx.fillStyle = a > 0.3 ? c : C.faint; ctx.beginPath(); ctx.arc(x - 12 + Math.sin(12 * 0.9 + tab) * 9, y + 34 - 66, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  function dash(x, y, c, a, t) {
    const W = 130, H = 78;
    ctx.strokeStyle = a > 0.3 ? c : "#3a3f48"; ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.roundRect(x - W / 2, y - H / 2, W, H, 6); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const v = 0.3 + 0.6 * Math.abs(Math.sin(i * 1.3 + t * 0.8));
      ctx.fillStyle = a > 0.3 ? U.rgba(FAM[i % 5], 0.8) : "#2a2e35";
      ctx.fillRect(x - W / 2 + 10 + i * 12, y + H / 2 - 10 - v * 44, 7, v * 44);
    }
  }
  function map(x, y, c, a, t) {
    const W = 130, H = 78;
    ctx.strokeStyle = a > 0.3 ? c : "#3a3f48"; ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.roundRect(x - W / 2, y - H / 2, W, H, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#1e2228";
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - W / 2 + i * W / 6, y - H / 2); ctx.lineTo(x - W / 2 + i * W / 6, y + H / 2); ctx.stroke(); }
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - W / 2, y - H / 2 + i * H / 4); ctx.lineTo(x + W / 2, y - H / 2 + i * H / 4); ctx.stroke(); }
    [[-30, -10, 22], [18, 12, 26], [36, -18, 14]].forEach(([dx, dy, r], i) => {
      ctx.fillStyle = U.rgba(a > 0.3 ? [C.red, C.amber, C.teal][i] : C.mute, 0.18 + 0.08 * Math.sin(t * 2 + i));
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = a > 0.3 ? C.ink : C.faint; ctx.beginPath(); ctx.arc(x + dx, y + dy, 2, 0, Math.PI * 2); ctx.fill();
    });
  }

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      T.forEach((_, i) => (lit[i] = U.follow(lit[i], i === step ? 1 : 0, dt, 0.3)));
      const core = [w * 0.13, h * 0.5];
      const pos = T.map((_, i) => [w * 0.52, h * (0.2 + i * 0.3)]);

      // paths + particles
      pos.forEach((p, i) => {
        const c1 = [w * 0.32, core[1]], c2 = [w * 0.34, p[1]];
        ctx.strokeStyle = lit[i] > 0.3 ? U.rgba(T[i].color, 0.5) : "#1e2228"; ctx.lineWidth = 1 + lit[i];
        ctx.beginPath(); ctx.moveTo(...core); ctx.bezierCurveTo(...c1, ...c2, p[0] - 70, p[1]); ctx.stroke(); ctx.lineWidth = 1;
        if (Math.random() < dt * (2 + lit[i] * 10)) parts.push({ i, u: 0, c: FAM[Math.floor(Math.random() * 5)] });
      });
      for (let k = parts.length - 1; k >= 0; k--) {
        const q = parts[k]; q.u += dt * 0.45;
        if (q.u > 1) { parts.splice(k, 1); continue; }
        const p = pos[q.i], u = q.u, v = 1 - u;
        const P0 = core, P1 = [w * 0.32, core[1]], P2 = [w * 0.34, p[1]], P3 = [p[0] - 70, p[1]];
        const x = v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0];
        const y = v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1];
        ctx.fillStyle = lit[q.i] > 0.3 ? q.c : U.rgba(C.mute, 0.5); ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }

      // core
      ctx.fillStyle = "#000"; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(...core, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      FAM.forEach((c, i) => { const a = t * 0.8 + (i / 5) * Math.PI * 2; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(core[0] + Math.cos(a) * 46, core[1] + Math.sin(a) * 46, 3, 0, Math.PI * 2); ctx.fill(); });
      U.text(ctx, "research", core[0], core[1] - 5, { color: C.ink, size: 10.5, align: "center", base: "middle" });
      U.text(ctx, "findings", core[0], core[1] + 8, { color: C.ink, size: 10.5, align: "center", base: "middle" });

      // devices + chips
      T.forEach((d, i) => {
        const [x, y] = pos[i];
        ({ phone, dash, map })[d.kind](x, y, d.color, lit[i], t);
        d.chips.forEach((c, j) => {
          const a = U.clamp(lit[i] * 1.6 - j * 0.25);
          ctx.globalAlpha = 0.25 + a * 0.75;
          U.pill(ctx, c, x + 84, y - 26 + j * 26, { color: a > 0.5 ? C.ink : C.faint, border: a > 0.5 ? d.color : "#23272e", size: 10.5, align: "left" });
          ctx.globalAlpha = 1;
        });
      });
    },
  };
};
