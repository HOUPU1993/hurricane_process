// 02 · The gap. Steps 1–3: H, E, V predict the aggregate rate but miss individual choices.
// Step 4: two households with the same profile make different choices; one specific
// motivation explains each. A bicycle analogy runs underneath. Illustrative content.
ANIM.model = (ctx, api) => {
  const R = U.rng(8);
  const N = 24;
  const observed = Array.from({ length: N }, () => R() < 0.55);
  const pred = observed.map((o) => (R() < 0.62 ? o : !o));
  const HH = [
    { name: "Household A", choice: "LEFT", color: C.amber, quote: "My daughter begged me to come stay with her." },
    { name: "Household B", choice: "STAYED", color: C.red, quote: "The shelter wouldn't take my dogs." },
  ];
  const MACRO = [["income", 0.62, "$62k"], ["age", 0.54, "54"], ["homeowner", 1, "yes"], ["evacuation zone", 1, "A"]];
  const BIKE = [["money", true], ["knows where to buy", true], ["motivation", false], ["bought a bike", null]];
  const face = Array.from({ length: 70 }, () => {
    const a = R() * 6.283, r = Math.sqrt(R());
    return R() < 0.55 ? [Math.cos(a) * r * 6, -8 + Math.sin(a) * r * 7.5] : [(R() - 0.5) * 22 * (0.5 + R() * 0.5), 3 + R() * 8];
  });
  let net = 1, bars = 0, rows = 0, twin = 0;

  function network(t, step) {
    const { w, h } = api;
    const IN = [["H", "hazard", "wind · surge"], ["E", "exposure", "zone · distance"], ["V", "vulnerability", "income · age · housing"]];
    const ix = w * 0.1, D = [w * 0.42, h * 0.5], iy = (k) => h * (0.26 + k * 0.2);
    IN.forEach((_, k) => {
      const p0 = [ix + 22, iy(k)], p1 = [(ix + D[0]) / 2, iy(k)], p2 = [D[0] - 38, D[1]];
      ctx.strokeStyle = U.rgba(C.blue, step === 0 ? 0.55 : 0.25);
      ctx.beginPath(); ctx.moveTo(...p0); ctx.quadraticCurveTo(...p1, ...p2); ctx.stroke();
      for (let j = 0; j < 3; j++) { const q = U.quad(p0, p1, p2, (t * 0.5 + j / 3 + k * 0.1) % 1); ctx.fillStyle = C.blue; ctx.fillRect(q[0] - 1.5, q[1] - 1.5, 3, 3); }
    });
    if (step === 2) U.text(ctx, "PREDICTORS", ix - 20, iy(0) - 40, { color: C.mute, size: 10 });
    IN.forEach(([s, name, tags], k) => {
      const on = step === 0;
      ctx.fillStyle = "#000"; ctx.strokeStyle = on ? C.blue : "#3a3f48"; ctx.lineWidth = on ? 1.6 : 1;
      ctx.beginPath(); ctx.arc(ix, iy(k), 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
      U.text(ctx, s, ix, iy(k) + 1, { color: on ? C.blue : C.mute, size: 16, align: "center", base: "middle", sans: true, weight: 600 });
      U.text(ctx, name, ix, iy(k) + 36, { color: C.faint, size: 10, align: "center" });
      if (step === 2) U.text(ctx, tags, ix + 30, iy(k) - 20, { color: C.mute, size: 9.5 });
    });
    ctx.fillStyle = "#000"; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(D[0], D[1], 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
    ctx.strokeStyle = U.rgba(C.ink, 0.2); ctx.beginPath(); ctx.arc(D[0], D[1], 46 + Math.sin(t * 2) * 3, 0, Math.PI * 2); ctx.stroke();
    U.text(ctx, "decision", D[0], D[1] + 1, { color: C.ink, size: 11, align: "center", base: "middle" });
    U.text(ctx, "f(H × E × V)", D[0], D[1] + 64, { color: C.mute, size: 11, align: "center" });

    const rx = w * 0.6, rw = w * 0.36;
    if (bars > 0.02) {
      ctx.globalAlpha *= bars;
      U.text(ctx, "EVACUATION RATE", rx, h * 0.2, { color: C.faint, size: 10 });
      [["predicted", 0.58, C.blue], ["observed", 0.55, C.ink]].forEach(([l, v, c], i) => {
        const y = h * 0.24 + i * 22;
        ctx.fillStyle = "#15171b"; ctx.fillRect(rx + 74, y, rw - 74, 8);
        ctx.fillStyle = c; ctx.fillRect(rx + 74, y, (rw - 74) * v * bars, 8);
        U.text(ctx, l, rx, y + 8, { color: C.mute, size: 10.5 });
        U.text(ctx, `${Math.round(v * 100)}%`, rx + rw, y - 3, { color: c, size: 10.5, align: "right" });
      });
      U.text(ctx, "close at the aggregate", rx, h * 0.24 + 58, { color: C.faint, size: 10 });
      ctx.globalAlpha /= bars;
    }
    if (rows > 0.02) {
      ctx.globalAlpha *= rows;
      U.text(ctx, "INDIVIDUAL HOUSEHOLDS", rx, h * 0.54, { color: C.faint, size: 10 });
      const gap = (rw - 74) / N;
      [["predicted", pred], ["observed", observed]].forEach(([l, arr], r) => {
        const y = h * 0.6 + r * 30;
        U.text(ctx, l, rx, y + 4, { color: C.mute, size: 10.5 });
        arr.forEach((v, i) => {
          const x = rx + 74 + gap * (i + 0.5);
          ctx.fillStyle = v ? C.amber : "#3a3f48"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
          if (r === 0 && v !== observed[i]) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1; }
        });
      });
      ctx.globalAlpha /= rows;
    }
  }

  function twins(t) {
    const { w, h } = api;
    const age = api.stepT;
    U.text(ctx, "SAME PROFILE, DIFFERENT CHOICE", w * 0.04, h * 0.1, { color: C.mute, size: 10.5 });
    U.text(ctx, "as in survey-based evacuation studies", w * 0.04, h * 0.1 + 16, { color: C.faint, size: 10 });
    HH.forEach((hh, i) => {
      const x = w * (0.04 + i * 0.5), cw = w * 0.42, y = h * 0.2;
      const reveal = U.clamp((age - 0.4 - i * 0.3) * 2);
      // header with point-cloud head
      for (const [fx, fy] of face) { ctx.fillStyle = U.rgba(C.ink, 0.7); ctx.fillRect(x + 12 + fx, y + 12 + fy, 1.4, 1.4); }
      U.text(ctx, hh.name, x + 34, y + 14, { color: C.ink, size: 15, sans: true, weight: 600, base: "middle" });
      // macro indicators: identical for both
      MACRO.forEach(([l, v, txt], k) => {
        const yy = y + 48 + k * 20;
        U.text(ctx, l, x, yy + 7, { color: C.faint, size: 10 });
        ctx.fillStyle = "#15171b"; ctx.fillRect(x + 104, yy, cw - 150, 6);
        ctx.fillStyle = "#4a505a"; ctx.fillRect(x + 104, yy, (cw - 150) * v, 6);
        U.text(ctx, txt, x + cw - 4, yy + 7, { color: C.mute, size: 10, align: "right" });
      });
      U.text(ctx, "macro indicators: identical", x, y + 140, { color: C.faint, size: 9.5 });
      // specific reason → decision
      const chars = Math.floor(U.clamp((age - 1 - i * 0.8) * 1.2) * hh.quote.length);
      const qy = y + 178;
      ctx.strokeStyle = U.rgba(hh.color, 0.5 + 0.5 * reveal); ctx.fillStyle = "#000";
      ctx.font = U.sans(13, 400);
      const tw = Math.min(cw - 10, ctx.measureText(`“${hh.quote}”`).width + 22);
      ctx.beginPath(); ctx.roundRect(x, qy - 16, tw, 32, 10); ctx.fill(); ctx.stroke();
      U.text(ctx, `“${hh.quote.slice(0, chars)}${chars < hh.quote.length ? "▍" : "”"}`, x + 11, qy, { color: C.ink, size: 13, sans: true, weight: 400, base: "middle" });
      U.text(ctx, "SPECIFIC REASON", x, qy + 32, { color: hh.color, size: 9.5 });
      const done = chars >= hh.quote.length;
      ctx.globalAlpha *= done ? 1 : 0.25;
      ctx.strokeStyle = hh.color; ctx.beginPath(); ctx.moveTo(x + 20, qy + 44); ctx.lineTo(x + 20, qy + 66); ctx.stroke();
      U.pill(ctx, hh.choice, x + 20, qy + 80, { color: hh.color, border: hh.color, size: 12 });
      ctx.globalAlpha /= done ? 1 : 0.25;
    });
    // bicycle analogy
    const by = h * 0.9, bx0 = w * 0.04, step = (w * 0.9) / BIKE.length;
    U.text(ctx, "EVERYDAY ANALOGY · buying a bicycle", bx0, by - 26, { color: C.faint, size: 10 });
    BIKE.forEach(([l, ok], k) => {
      const x = bx0 + k * step;
      const isM = ok === false, isEnd = ok === null;
      const label = ok === true ? `${l} ✓` : l;
      const col = isM ? C.amber : isEnd ? C.ink : C.mute;
      const pw = U.pill(ctx, label, x, by, { color: col, border: isM ? C.amber : isEnd ? C.ink : "#2a2e35", size: 11, align: "left" });
      if (isM) { ctx.strokeStyle = U.rgba(C.amber, 0.35); ctx.beginPath(); ctx.roundRect(x - 4, by - 15, pw + 8, 30, 15); ctx.stroke(); }
      if (k < BIKE.length - 1) U.text(ctx, k < 2 ? "+" : "→", x + pw + (step - pw) / 2, by + 4, { color: C.faint, size: 12, align: "center" });
    });
  }

  return {
    draw(t, dt) {
      const { step } = api;
      bars = U.follow(bars, step >= 1 && step < 3 ? 1 : 0, dt, 0.4);
      rows = U.follow(rows, step === 2 ? 1 : 0, dt, 0.4);
      net = U.follow(net, step === 3 ? 0 : 1, dt, 0.35);
      twin = U.follow(twin, step === 3 ? 1 : 0, dt, 0.35);
      if (net > 0.02) { ctx.globalAlpha = net; network(t, step); ctx.globalAlpha = 1; }
      if (twin > 0.02) { ctx.globalAlpha = twin; twins(t); ctx.globalAlpha = 1; }
    },
  };
};
