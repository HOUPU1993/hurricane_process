// 05 · Evacuation phases (Hurricane Ian dates).
// Step 1: phase-specific factors light up as the marker sweeps; general factors (taken from the
//         framework, not tied to a phase) stay on underneath all three phases.
// Step 2: typical pairs that compete (pull opposite ways) or reinforce (pull the same way).
ANIM.stream = (ctx, api) => {
  const MCOL = { M1: C.teal, M2: C.amber, M3: C.violet, M4: C.red, M5: C.blue, M6: "#c9ccd2" };
  const PH = [
    { from: 0, to: 0.333, color: "#5d636e", name: "Phase I · pre-hurricane", sub: "9/23 – 9/27 · perceived risk",
      items: ["Evacuation order (type, timing)", "Distance to predicted track", "Historical flooding"] },
    { from: 0.333, to: 0.466, color: C.red, name: "Phase II · during", sub: "9/28 – 9/29 · actual exposure",
      items: ["Distance to actual track", "Actual wind speed"] },
    { from: 0.466, to: 1, color: C.amber, name: "Phase III · post-hurricane", sub: "9/30 – 10/7 · impacts at home",
      items: ["Flooding", "Power outage", "House damage"] },
  ];
  // general factors: framework nodes that are not tied to one phase
  const GEN = [["M1", "False alarms"], ["M1", "Optimistic bias"], ["M2", "Mortgage status"], ["M2", "Flood insurance"], ["M3", "Tenure length"], ["M5", "Peer evacuation"]];
  // typical pairs (hypothesized): compete = pull opposite ways, reinforce = pull the same way
  const PAIRS = [
    { kind: "compete", a: ["M4", "Evacuation order", "Phase I"], b: ["M1", "False alarms", "general"] },
    { kind: "reinforce", a: ["M4", "Actual exposure", "Phase II"], b: ["M5", "Peer evacuation", "general"], out: "leave" },
    { kind: "reinforce", a: ["M1", "Optimistic bias", "general"], b: ["M3", "Tenure length", "general"], out: "stay" },
  ];
  const lit = [0, 0, 0];
  let pairs = 0;

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const x0 = w * 0.02, x1 = w * 0.98, X = (u) => U.lerp(x0, x1, u);
      const mk = Math.min(1, (t * 0.06) % 1.08);
      const curPh = PH.findIndex((p) => mk >= p.from && mk < p.to + 1e-6);
      PH.forEach((_, i) => (lit[i] = U.follow(lit[i], step === 0 ? (i === curPh ? 1 : 0.2) : 0.35, dt, 0.3)));
      pairs = U.follow(pairs, step === 1 ? 1 : 0, dt, 0.35);
      const pos = {};
      // step 1 block (timeline, phases, general row) is centred vertically and hidden in step 2
      const blockTop = h * 0.07 - 20, blockBot = h * 0.56 + 46;
      const oy = (h - (blockBot - blockTop)) / 2 - blockTop;
      if (step === 0) {
      ctx.save(); ctx.translate(0, oy);

      // timeline
      const ry = h * 0.07;
      ctx.fillStyle = "#1a1d22"; ctx.beginPath(); ctx.roundRect(x0, ry - 3, x1 - x0, 6, 3); ctx.fill();
      PH.forEach((p, i) => {
        ctx.globalAlpha = 0.35 + lit[i] * 0.65; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.roundRect(X(p.from) + 1, ry - 6, X(p.to) - X(p.from) - 2, 12, 4); ctx.fill(); ctx.globalAlpha = 1;
      });
      [["9/23", 0, "left"], ["9/28 landfall", 0.333, "center"], ["9/30", 0.466, "center"], ["10/7", 1, "right"]].forEach(([l, u, al]) =>
        U.text(ctx, l, X(u), ry + 22, { color: C.faint, size: 10.5, align: al }));
      if (step === 0) { const mx = X(mk); ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 10; ctx.fillRect(mx - 2, ry - 15, 4, 30); ctx.shadowBlur = 0; }

      // phase columns
      const colY = h * 0.17, colW = (x1 - x0) / 3;
      PH.forEach((p, i) => {
        const cx = x0 + i * colW, a = lit[i];
        ctx.fillStyle = U.mix("#2a2e35", p.color === "#5d636e" ? "#8b919c" : p.color, a); ctx.fillRect(cx, colY, 2, h * 0.24);
        ctx.globalAlpha = 0.3 + a * 0.7;
        U.text(ctx, p.name, cx + 14, colY + 18, { color: C.ink, size: 16, sans: true, weight: 600 });
        U.text(ctx, p.sub, cx + 14, colY + 38, { color: C.mute, size: 10.5 });
        p.items.forEach((label, k) => {
          const y = colY + 66 + k * 26;
          ctx.fillStyle = C.mute; ctx.beginPath(); ctx.arc(cx + 20, y - 4, 2.5, 0, Math.PI * 2); ctx.fill();
          U.text(ctx, label, cx + 30, y, { color: C.ink, size: 13.5, sans: true, weight: 400 });
          pos[`p${i}:${k}`] = [cx + 30 + ctx.measureText(label).width / 2, y + 6];
        });
        ctx.globalAlpha = 1;
      });

      // general factors: one bracket spanning all phases, chips underneath
      const gy = h * 0.56;
      const ga = step === 0 ? 1 : 0.3;
      ctx.globalAlpha = ga;
      U.text(ctx, "GENERAL · ACT IN EVERY PHASE", x0, gy - 16, { color: C.mute, size: 10.5 });
      ctx.strokeStyle = "#3a3f48"; ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
      PH.forEach((p) => {
        const px = X((p.from + p.to) / 2);
        ctx.beginPath(); ctx.moveTo(px, gy); ctx.lineTo(px, gy - 8); ctx.stroke();
      });
      const chipY = gy + 30, step2 = (x1 - x0) / GEN.length;
      GEN.forEach(([code, label], k) => {
        const cx = x0 + step2 * (k + 0.5), col = MCOL[code];
        const pulse = step === 0 ? 0.85 + 0.15 * Math.sin(t * 2 + k) : 1;
        ctx.strokeStyle = "#2a2e35"; ctx.beginPath(); ctx.moveTo(cx, gy); ctx.lineTo(cx, chipY - 12); ctx.stroke();
        ctx.globalAlpha = ga * pulse;
        const wd = U.pill(ctx, `${code} · ${label}`, cx, chipY, { color: C.ink, border: col, size: 11 });
        ctx.globalAlpha = ga;
        pos[`g${k}`] = [cx, chipY - 12];
        pos[`gw${k}`] = wd;
      });
      ctx.globalAlpha = 1;

      ctx.restore();
      }

      // pairs: compete (rope pulled both ways) or reinforce (two arrows joining)
      if (pairs > 0.02) {
        ctx.globalAlpha = pairs;
        const rowH = Math.min(56, h * 0.09), py0 = h / 2 - rowH;
        const ax = x0 + (x1 - x0) * 0.36, bx = x0 + (x1 - x0) * 0.64;
        PAIRS.forEach((q, i) => {
          const y = py0 + i * rowH, compete = q.kind === "compete";
          const chip = (e, x, align) => U.pill(ctx, `${e[0]} · ${e[1]}`, x, y, { color: C.ink, border: MCOL[e[0]], size: 11, align });
          const wa = chip(q.a, ax, "right"), wb = chip(q.b, bx, "left");
          U.text(ctx, q.a[2], ax - wa - 8, y + 4, { color: C.faint, size: 9.5, align: "right" });
          U.text(ctx, q.b[2], bx + wb + 8, y + 4, { color: C.faint, size: 9.5 });
          const l = ax + 10, r = bx - 10, mid = (l + r) / 2;
          if (compete) {
            const k = mid + Math.sin(t * 2.4 + i * 1.3) * (r - l) * 0.12;
            ctx.lineWidth = 2;
            ctx.strokeStyle = C.green; ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(k, y); ctx.stroke();
            ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(k, y); ctx.lineTo(r, y); ctx.stroke();
            ctx.lineWidth = 1;
            ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(k, y, 4.5, 0, Math.PI * 2); ctx.fill();
            U.text(ctx, "COMPETE", mid, y - 9, { color: C.red, size: 9.5, align: "center" });
          } else {
            ctx.strokeStyle = C.teal; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(mid - 6, y); ctx.moveTo(r, y); ctx.lineTo(mid + 6, y); ctx.stroke(); ctx.lineWidth = 1;
            for (let j = 0; j < 3; j++) {
              const u = (t * 0.6 + j / 3) % 1;
              ctx.fillStyle = C.teal;
              ctx.fillRect(U.lerp(l, mid - 6, u) - 1.6, y - 1.6, 3.2, 3.2);
              ctx.fillRect(U.lerp(r, mid + 6, u) - 1.6, y - 1.6, 3.2, 3.2);
            }
            ctx.fillStyle = C.teal; ctx.beginPath(); ctx.arc(mid, y, 4.5 + Math.sin(t * 3) * 0.8, 0, Math.PI * 2); ctx.fill();
            U.text(ctx, `REINFORCE → ${q.out}`, mid, y - 9, { color: C.teal, size: 9.5, align: "center" });
          }
        });
        U.text(ctx, "typical pairs · hypothesized · green pulls toward leaving, red toward staying", x1, h * 0.985, { color: C.faint, size: 9.5, align: "right" });
        ctx.globalAlpha = 1;
      }
    },
  };
};
