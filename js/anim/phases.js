// 01 · Management stages on a storm timeline; tasks stack up above the rail.
// Bullet 4 turns to the residents: short interview clips on why people stay.
ANIM.phases = (ctx, api) => {
  const PH = [
    { from: 0, to: 0.42, color: "#5d636e", name: "PRE-DISASTER", tasks: ["SLOSH evacuation zones", "flood insurance", "building codes", "shelter & route plans", "buyout programs"] },
    { from: 0.42, to: 0.6, color: C.red, name: "DURING", tasks: ["evacuation orders", "risk communication", "traffic management", "emergency rescue"] },
    { from: 0.6, to: 1, color: C.amber, name: "POST-DISASTER", tasks: ["housing reconstruction funds", "FEMA individual assistance", "SBA disaster loans", "power restoration", "debris removal"] },
  ];
  // Illustrative interview clips; one per reason for staying.
  const VOICES = [
    { tag: "cannot leave", color: C.red, quote: "I don't have a car, and I have nowhere to go." },
    { tag: "do not trust", color: C.violet, quote: "They always say it's the big one." },
    { tag: "weak signal", color: C.teal, quote: "The warning didn't sound that serious." },
    { tag: "experience", color: C.blue, quote: "I've ridden out storms here before." },
    { tag: "social influence", color: C.amber, quote: "None of my neighbors were leaving." },
  ];
  const R = U.rng(5);
  const people = Array.from({ length: 300 }, () => ({ u: R(), v: R(), ph: R() * 6.28, sp: 0.3 + R() * 0.7 }));
  // a small point-cloud head for each speaker
  const face = Array.from({ length: 90 }, () => {
    const a = R() * 6.283, r = Math.sqrt(R());
    return R() < 0.55 ? [Math.cos(a) * r * 7, -9 + Math.sin(a) * r * 8.5] : [(R() - 0.5) * 26 * (0.5 + R() * 0.5), 4 + R() * 10];
  });
  let stormX = 0.2, talk = 0;
  const lit = [0, 0, 0];

  function speaker(x, y, v, on, t, age) {
    const a = 0.35 + on * 0.65;
    ctx.globalAlpha = a;
    for (const [fx, fy] of face) { ctx.fillStyle = on > 0.5 ? v.color : C.mute; ctx.fillRect(x + fx - 0.7, y + fy - 0.7, 1.4, 1.4); }
    // sound bars while speaking
    if (on > 0.5) for (let k = 0; k < 5; k++) {
      const hgt = 3 + Math.abs(Math.sin(t * 9 + k * 1.7)) * 10;
      ctx.fillStyle = v.color; ctx.fillRect(x - 10 + k * 5, y + 22 - hgt / 2 + 6, 2.5, hgt);
    }
    // bubble
    const chars = on > 0.5 ? Math.min(v.quote.length, Math.floor(age * 30)) : v.quote.length;
    const text = `“${v.quote.slice(0, chars)}${chars < v.quote.length ? "▍" : "”"}`;
    ctx.font = U.sans(13, 400);
    const tw = ctx.measureText(`“${v.quote}”`).width, bx = x + 24, by = y - 18;
    ctx.fillStyle = "#000"; ctx.strokeStyle = on > 0.5 ? v.color : "#2a2e35";
    ctx.beginPath(); ctx.roundRect(bx, by, tw + 22, 30, 10); ctx.fill(); ctx.stroke();
    U.text(ctx, text, bx + 11, by + 15, { color: on > 0.5 ? C.ink : C.mute, size: 13, sans: true, weight: 400, base: "middle" });
    U.text(ctx, v.tag.toUpperCase(), bx + 2, by + 46, { color: on > 0.5 ? v.color : C.faint, size: 9.5 });
    ctx.globalAlpha = 1;
  }

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const x0 = w * 0.05, x1 = w * 0.95, X = (u) => U.lerp(x0, x1, u);
      talk = U.follow(talk, step === 3 ? 1 : 0, dt, 0.45);
      const ry = U.lerp(h * 0.5, h * 0.17, talk);
      const target = step < 3 ? (PH[step].from + PH[step].to) / 2 : (t * 0.05) % 1;
      stormX = step < 3 ? U.follow(stormX, target, dt, 0.5) : target;
      PH.forEach((_, i) => (lit[i] = U.follow(lit[i], i === step ? 1 : 0, dt, 0.25)));

      // rail
      ctx.fillStyle = "#1a1d22"; ctx.beginPath(); ctx.roundRect(x0, ry - 3, x1 - x0, 6, 3); ctx.fill();
      PH.forEach((p, i) => {
        ctx.globalAlpha = 0.35 + lit[i] * 0.65;
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.roundRect(X(p.from) + 1, ry - 6, X(p.to) - X(p.from) - 2, 12, 4); ctx.fill();
        ctx.globalAlpha = 1;
        U.text(ctx, p.name, X(p.from) + 2, ry + 26, { color: lit[i] > 0.5 ? C.ink : C.faint, size: 11 });
        // task stack (fades out when the residents speak)
        const cx = X((p.from + p.to) / 2);
        p.tasks.forEach((task, k) => {
          const appear = U.clamp((api.enterT - 0.2 - i * 0.25 - k * 0.12) * 3) * (1 - talk);
          if (appear <= 0.01) return;
          ctx.globalAlpha = appear * (0.3 + lit[i] * 0.7);
          U.pill(ctx, task, cx, ry - 34 - k * 30 - (1 - appear) * 10, { color: lit[i] > 0.5 ? C.ink : C.mute, border: lit[i] > 0.5 ? p.color : "#2a2e35", size: 10.5 });
          ctx.globalAlpha = 1;
        });
      });
      U.text(ctx, "landfall", X(0.42), ry - 14, { color: C.faint, size: 10, align: "center" });

      // storm glyph
      const sx = X(stormX);
      for (let k = 0; k < 46; k++) {
        const a = k * 0.55 - t * 2.4, r = 3 + k * 0.42;
        ctx.fillStyle = U.rgba(C.ink, 0.9 - k / 52);
        ctx.fillRect(sx + Math.cos(a) * r - 1, ry + Math.sin(a) * r * 0.9 - 1, 2, 2);
      }

      // residents (steps 1–3)
      if (talk < 0.98) {
        ctx.globalAlpha = 1 - talk;
        const by0 = h * 0.66, by1 = h * 0.94;
        for (const p of people) {
          const x = X(p.u) + Math.sin(t * p.sp + p.ph) * 6, y = U.lerp(by0, by1, p.v) + Math.cos(t * p.sp * 0.8 + p.ph) * 4;
          ctx.fillStyle = "#3a3f48"; ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
        U.text(ctx, "residents", x0, by1 + 18, { color: C.faint, size: 11 });
        ctx.globalAlpha = 1;
      }

      // interviews (step 4)
      if (talk > 0.02) {
        ctx.globalAlpha = talk;
        const top = h * 0.34, gap = (h * 0.6) / VOICES.length;
        const cycle = 2.6, cur = Math.floor(api.stepT / cycle) % VOICES.length, age = api.stepT % cycle;
        U.text(ctx, "● REC", x0, top - 22, { color: Math.sin(t * 4) > 0 ? C.red : "#5a2326", size: 10.5 });
        U.text(ctx, "WHY RESIDENTS STAY · illustrative quotes", x0 + 50, top - 22, { color: C.faint, size: 10.5 });
        VOICES.forEach((v, i) => {
          const x = x0 + 16 + (i % 2) * w * 0.08, y = top + 16 + i * gap;
          speaker(x, y, v, i === cur ? 1 : 0, t, age);
        });
        ctx.globalAlpha = 1;
      }
    },
  };
};
