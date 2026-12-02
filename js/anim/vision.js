// 04 · Three rings — understand, anticipate, support — swept by a four-year clock.
// Particles leave the centre (households) and take the colour of each ring they cross.
ANIM.vision = (ctx, api) => {
  const RINGS = [["UNDERSTAND", C.teal], ["ANTICIPATE", C.violet], ["SUPPORT", C.amber]];
  const R = U.rng(3);
  const P = Array.from({ length: 260 }, () => ({ a: R() * 6.283, r: R(), v: 0.05 + R() * 0.08 }));
  const lit = [0, 0, 0];

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const cx = w * 0.46, cy = h * 0.52, S = Math.min(w * 0.42, h * 0.42);
      const rad = [0.36, 0.66, 0.96].map((k) => k * S);
      RINGS.forEach((_, i) => (lit[i] = U.follow(lit[i], i === step ? 1 : 0, dt, 0.3)));

      // rings
      RINGS.forEach(([name, c], i) => {
        ctx.strokeStyle = lit[i] > 0.1 ? U.rgba(c, 0.25 + lit[i] * 0.6) : "#23272e";
        ctx.lineWidth = 1 + lit[i] * 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, rad[i], 0, Math.PI * 2); ctx.stroke();
        U.text(ctx, name, cx + rad[i] + 8, cy - 6, { color: lit[i] > 0.5 ? c : C.faint, size: 10.5 });
      });
      // year ticks and sweep
      for (let y = 0; y < 4; y++) {
        const a = -Math.PI / 2 + (y / 4) * Math.PI * 2;
        ctx.strokeStyle = "#2a2e35"; ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rad[2], cy + Math.sin(a) * rad[2]); ctx.lineTo(cx + Math.cos(a) * (rad[2] + 10), cy + Math.sin(a) * (rad[2] + 10)); ctx.stroke();
        const m = a + Math.PI / 4;
        U.text(ctx, `Y${y + 1}`, cx + Math.cos(m) * (rad[2] + 18), cy + Math.sin(m) * (rad[2] + 18), { color: C.faint, size: 10, align: "center", base: "middle" });
      }
      const sweep = -Math.PI / 2 + ((t * 0.12) % 1) * Math.PI * 2;
      const g = ctx.createConicGradient(sweep - 0.6, cx, cy);
      g.addColorStop(0, "rgba(230,232,236,0)"); g.addColorStop(0.095, "rgba(230,232,236,0.08)"); g.addColorStop(0.1, "rgba(230,232,236,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad[2], 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = U.rgba(C.ink, 0.35); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sweep) * rad[2], cy + Math.sin(sweep) * rad[2]); ctx.stroke();

      // particles
      for (const p of P) {
        p.r += p.v * dt * 0.6;
        if (p.r > 1.05) { p.r = 0; p.a = R() * 6.283; }
        const d = p.r * rad[2];
        const ring = d < rad[0] ? 0 : d < rad[1] ? 1 : 2;
        const c = RINGS[ring][1];
        const a = lit[ring] > 0.3 ? 0.9 : 0.25;
        ctx.fillStyle = lit[ring] > 0.3 ? U.rgba(c, a) : U.rgba(C.ink, a);
        ctx.fillRect(cx + Math.cos(p.a) * d - 1, cy + Math.sin(p.a) * d - 1, 2, 2);
      }
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      U.text(ctx, "households", cx, cy + 18, { color: C.faint, size: 10, align: "center" });
    },
  };
};
