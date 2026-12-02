// 01 · Management stages on a storm timeline; tasks stack up above the rail,
// the people they serve drift below it — grey until step 4 asks who they are.
ANIM.phases = (ctx, api) => {
  const PH = [
    { from: 0, to: 0.42, color: "#5d636e", name: "PREPARE", tasks: ["forecast", "evacuation zones", "shelters", "messaging"] },
    { from: 0.42, to: 0.6, color: C.red, name: "RESPOND", tasks: ["orders", "contraflow", "traffic", "rescue"] },
    { from: 0.6, to: 1, color: C.amber, name: "RECOVER", tasks: ["damage check", "FEMA aid", "rebuild funds"] },
  ];
  const TYPES = [C.violet, C.red, C.amber, C.teal, C.blue];
  const R = U.rng(5);
  const people = Array.from({ length: 420 }, () => ({ u: R(), v: R(), ph: R() * 6.28, k: Math.floor(R() * 5), sp: 0.3 + R() * 0.7 }));
  let stormX = 0.2, color = 0, lit = [0, 0, 0];

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const x0 = w * 0.05, x1 = w * 0.95, ry = h * 0.5, X = (u) => U.lerp(x0, x1, u);
      const target = step < 3 ? (PH[step].from + PH[step].to) / 2 : (t * 0.05) % 1;
      stormX = step < 3 ? U.follow(stormX, target, dt, 0.5) : target;
      color = U.follow(color, step === 3 ? 1 : 0, dt, 0.5);
      PH.forEach((_, i) => (lit[i] = U.follow(lit[i], i === step ? 1 : 0, dt, 0.25)));

      // rail
      ctx.fillStyle = "#1a1d22"; ctx.beginPath(); ctx.roundRect(x0, ry - 3, x1 - x0, 6, 3); ctx.fill();
      PH.forEach((p, i) => {
        ctx.globalAlpha = 0.35 + lit[i] * 0.65;
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.roundRect(X(p.from) + 1, ry - 6, X(p.to) - X(p.from) - 2, 12, 4); ctx.fill();
        ctx.globalAlpha = 1;
        U.text(ctx, p.name, X(p.from) + 2, ry + 26, { color: lit[i] > 0.5 ? C.ink : C.faint, size: 11 });
        // task stack
        const cx = X((p.from + p.to) / 2);
        p.tasks.forEach((task, k) => {
          const appear = U.clamp((api.enterT - 0.2 - i * 0.25 - k * 0.12) * 3);
          if (appear <= 0) return;
          ctx.globalAlpha = appear * (0.3 + lit[i] * 0.7) * (1 - color * 0.6);
          U.pill(ctx, task, cx, ry - 34 - k * 30 - (1 - appear) * 10, { color: lit[i] > 0.5 ? C.ink : C.mute, border: lit[i] > 0.5 ? p.color : "#2a2e35" });
          ctx.globalAlpha = 1;
        });
      });
      U.text(ctx, "landfall", X(0.42), ry - 14, { color: C.faint, size: 10, align: "center" });

      // storm glyph
      const sx = X(stormX), sy = ry;
      for (let k = 0; k < 46; k++) {
        const a = k * 0.55 - t * 2.4, r = 3 + k * 0.42;
        ctx.fillStyle = U.rgba(C.ink, 0.9 - k / 52);
        ctx.fillRect(sx + Math.cos(a) * r - 1, sy + Math.sin(a) * r * 0.9 - 1, 2, 2);
      }

      // people band
      const by0 = h * 0.64, by1 = h * 0.94;
      for (const p of people) {
        const x = X(p.u) + Math.sin(t * p.sp + p.ph) * 6, y = U.lerp(by0, by1, p.v) + Math.cos(t * p.sp * 0.8 + p.ph) * 4;
        const c = TYPES[p.k];
        ctx.fillStyle = color > 0.02 ? U.mix("#3a3f48", c, color) : "#3a3f48";
        const r = 1.6 + color * 0.8;
        ctx.fillRect(x - r / 2, y - r / 2, r, r);
      }
      ctx.globalAlpha = 0.4 + color * 0.6;
      U.text(ctx, color > 0.5 ? "residents · different reasons, different actions" : "residents", x0, by1 + 18, { color: color > 0.5 ? C.ink : C.faint, size: 11 });
      ctx.globalAlpha = 1;
    },
  };
};
