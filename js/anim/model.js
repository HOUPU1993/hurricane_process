// 03 · A tiny decision network. H, E, V explain the aggregate rate well but miss
// individual choices; adding motivation (M) closes much of the gap. Illustrative numbers.
ANIM.model = (ctx, api) => {
  const R = U.rng(8);
  const N = 24;
  const observed = Array.from({ length: N }, () => R() < 0.55);
  const base = observed.map((o) => (R() < 0.62 ? o : !o));
  const withM = observed.map((o, i) => (base[i] === o || R() < 0.75 ? o : base[i]));
  const acc = (p) => Math.round((p.filter((v, i) => v === observed[i]).length / N) * 100);
  let mOn = 0, rows = 0, bars = 0, flip = 0;

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      mOn = U.follow(mOn, step >= 3 ? 1 : 0, dt, 0.4);
      bars = U.follow(bars, step >= 1 ? 1 : 0, dt, 0.4);
      rows = U.follow(rows, step >= 2 ? 1 : 0, dt, 0.4);
      flip = step >= 3 ? Math.min(1, flip + dt * 0.8) : Math.max(0, flip - dt * 2);

      const IN = [["H", "hazard", C.blue], ["E", "exposure", C.blue], ["V", "vulnerability", C.blue], ["M", "motivation", C.amber]];
      const ix = w * 0.1, D = [w * 0.42, h * 0.5];
      const iy = (k) => h * (0.2 + k * 0.17);

      // edges with signal pulses
      IN.forEach(([s, , c], k) => {
        const a = k === 3 ? mOn : 1;
        if (a < 0.02) return;
        const p0 = [ix + 22, iy(k)], p1 = [(ix + D[0]) / 2, iy(k)], p2 = [D[0] - 38, D[1]];
        ctx.globalAlpha = a;
        ctx.strokeStyle = U.rgba(c, step === 0 || k === 3 ? 0.55 : 0.25); ctx.lineWidth = k === 3 ? 1.6 : 1;
        if (k === 3) ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(...p0); ctx.quadraticCurveTo(...p1, ...p2); ctx.stroke(); ctx.setLineDash([]);
        for (let j = 0; j < 3; j++) { const q = U.quad(p0, p1, p2, (t * 0.5 + j / 3 + k * 0.1) % 1); ctx.fillStyle = c; ctx.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3); }
        ctx.globalAlpha = 1;
      });
      // input nodes
      IN.forEach(([s, name, c], k) => {
        const a = k === 3 ? mOn : 1;
        if (a < 0.02) return;
        ctx.globalAlpha = a;
        const on = (k < 3 && step === 0) || (k === 3 && step === 3);
        ctx.fillStyle = "#000"; ctx.strokeStyle = on ? c : "#3a3f48"; ctx.lineWidth = on ? 1.6 : 1;
        ctx.beginPath(); ctx.arc(ix, iy(k), 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        U.text(ctx, s, ix, iy(k) + 1, { color: on ? c : C.mute, size: 16, align: "center", base: "middle", sans: true, weight: 600 });
        U.text(ctx, name, ix, iy(k) + 36, { color: C.faint, size: 10, align: "center" });
        if (k < 3 && step === 2) U.text(ctx, ["wind · surge", "zone · distance", "income · age · housing"][k], ix + 30, iy(k) - 20, { color: C.mute, size: 9.5 });
        ctx.globalAlpha = 1;
      });
      // decision node
      ctx.fillStyle = "#000"; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(D[0], D[1], 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = U.rgba(C.ink, 0.2); ctx.beginPath(); ctx.arc(D[0], D[1], 46 + Math.sin(t * 2) * 3, 0, Math.PI * 2); ctx.stroke();
      U.text(ctx, "decision", D[0], D[1] + 1, { color: C.ink, size: 11, align: "center", base: "middle" });
      U.text(ctx, mOn > 0.5 ? "f(H, E, V, M)" : "f(H × E × V)", D[0], D[1] + 64, { color: mOn > 0.5 ? C.amber : C.mute, size: 11, align: "center" });

      // aggregate bars
      const rx = w * 0.6, rw = w * 0.36;
      if (bars > 0.02) {
        ctx.globalAlpha = bars;
        U.text(ctx, "EVACUATION RATE", rx, h * 0.16, { color: C.faint, size: 10 });
        [["predicted", 0.58, C.blue], ["observed", 0.55, C.ink]].forEach(([l, v, c], i) => {
          const y = h * 0.2 + i * 22;
          ctx.fillStyle = "#15171b"; ctx.fillRect(rx + 74, y, rw - 74, 8);
          ctx.fillStyle = c; ctx.fillRect(rx + 74, y, (rw - 74) * v * bars, 8);
          U.text(ctx, l, rx, y + 8, { color: C.mute, size: 10.5 });
          U.text(ctx, `${Math.round(v * 100)}%`, rx + rw, y - 3, { color: c, size: 10.5, align: "right" });
        });
        U.text(ctx, "close at the aggregate", rx, h * 0.2 + 58, { color: C.faint, size: 10 });
        ctx.globalAlpha = 1;
      }
      // individual comparison
      if (rows > 0.02) {
        ctx.globalAlpha = rows;
        U.text(ctx, "INDIVIDUAL HOUSEHOLDS", rx, h * 0.5, { color: C.faint, size: 10 });
        const gap = (rw - 74) / N;
        const pred = base.map((b, i) => (flip > i / N ? withM[i] : b));
        [["predicted", pred], ["observed", observed]].forEach(([l, arr], r) => {
          const y = h * 0.56 + r * 30;
          U.text(ctx, l, rx, y + 4, { color: C.mute, size: 10.5 });
          arr.forEach((v, i) => {
            const x = rx + 74 + gap * (i + 0.5);
            ctx.fillStyle = v ? C.amber : "#3a3f48"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
            if (r === 0 && v !== observed[i]) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.stroke(); }
          });
        });
        const a = acc(pred);
        U.text(ctx, `${a}%`, rx, h * 0.78, { color: a > 75 ? C.amber : C.ink, size: 30, sans: true, weight: 600 });
        U.text(ctx, "households predicted correctly", rx + 74, h * 0.78 - 4, { color: C.faint, size: 10.5 });
        U.text(ctx, "● leave   ● stay   ○ mismatch · illustrative", rx, h * 0.85, { color: C.faint, size: 9.5 });
        ctx.globalAlpha = 1;
      }
    },
  };
};
