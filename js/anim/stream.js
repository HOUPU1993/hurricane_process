// 05 · Evacuation phases (Hurricane Ian dates). Phase-specific factors dominate one phase,
// general mechanisms run through all three, and some pull against each other.
// Signs follow the framework: + raises evacuation, − lowers it, ± mixed, ? unclear.
ANIM.stream = (ctx, api) => {
  const SIGN = { "+": C.green, "-": C.red, "±": C.amber, "?": C.faint, "": C.mute };
  const PH = [
    { from: 0, to: 0.333, color: "#5d636e", name: "Phase I · pre-hurricane", sub: "9/23 – 9/27 · perceived risk",
      items: [["Evacuation order (type, timing)", ""], ["Distance to predicted track", "-"], ["Historical flooding", "?"]] },
    { from: 0.333, to: 0.466, color: C.red, name: "Phase II · during", sub: "9/28 – 9/29 · actual exposure",
      items: [["Distance to actual track", "-"], ["Actual wind speed", ""]] },
    { from: 0.466, to: 1, color: C.amber, name: "Phase III · post-hurricane", sub: "9/30 – 10/7 · impacts at home",
      items: [["Flooding", "+"], ["Power outage", "+"], ["House damage", "+"]] },
  ];
  const GEN = [
    ["M1 Hurricane experience", "-", "past storms · false alarms · optimistic bias"],
    ["M2 Property attachment", "±", "mortgage · insurance · building type"],
    ["M3 Emotional attachment", "-", "tenure length · neighborhood cohesion"],
    ["M5 Social influence", "+", "neighbors leaving · ties to safer areas"],
    ["M6 Other constraints", "?", "traffic congestion"],
  ];
  // hypothesized competition: a pulls toward leaving (+), b toward staying (−), drawn in phase `at`
  const PULLS = [
    { at: 0, a: ["item", 0, 0], b: ["lane", 0], text: "evacuation order vs. false alarms" },
    { at: 1, a: ["lane", 3], b: ["lane", 2], text: "neighbors leaving vs. tenure" },
    { at: 2, a: ["item", 2, 1], b: ["lane", 1], text: "power outage vs. mortgage" },
  ];
  const lit = [0, 0, 0];
  let gen = 0, pull = 0;

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const x0 = w * 0.02, x1 = w * 0.98, X = (u) => U.lerp(x0, x1, u);
      const play = ((t * 0.06) % 1.08) / 1.0, mk = Math.min(1, play);
      const curPh = PH.findIndex((p) => mk >= p.from && mk < p.to + 1e-6);
      PH.forEach((_, i) => (lit[i] = U.follow(lit[i], step === 0 ? (i === curPh ? 1 : 0.15) : step === 2 ? 0.55 : 0.15, dt, 0.3)));
      gen = U.follow(gen, step === 1 ? 1 : step === 2 ? 0.55 : 0.2, dt, 0.3);
      pull = U.follow(pull, step === 2 ? 1 : 0, dt, 0.35);

      // timeline rail
      const ry = h * 0.08;
      ctx.fillStyle = "#1a1d22"; ctx.beginPath(); ctx.roundRect(x0, ry - 3, x1 - x0, 6, 3); ctx.fill();
      PH.forEach((p, i) => {
        ctx.globalAlpha = 0.35 + lit[i] * 0.65; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.roundRect(X(p.from) + 1, ry - 6, X(p.to) - X(p.from) - 2, 12, 4); ctx.fill(); ctx.globalAlpha = 1;
      });
      [["9/23", 0, "left"], ["9/28 landfall", 0.333, "center"], ["9/30", 0.466, "center"], ["10/7", 1, "right"]].forEach(([l, u, al]) =>
        U.text(ctx, l, X(u), ry + 22, { color: C.faint, size: 10.5, align: al }));
      if (step === 0) { const mx = X(mk); ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 10; ctx.fillRect(mx - 2, ry - 15, 4, 30); ctx.shadowBlur = 0; }

      // phase columns
      const colY = h * 0.2, colW = (x1 - x0) / 3;
      const pos = {};
      PH.forEach((p, i) => {
        const cx = x0 + i * colW, a = lit[i];
        ctx.fillStyle = U.mix("#2a2e35", p.color === "#5d636e" ? "#8b919c" : p.color, a); ctx.fillRect(cx, colY, 2, h * 0.27);
        ctx.globalAlpha = 0.3 + a * 0.7;
        U.text(ctx, p.name, cx + 14, colY + 18, { color: C.ink, size: 16, sans: true, weight: 600 });
        U.text(ctx, p.sub, cx + 14, colY + 38, { color: C.mute, size: 10.5 });
        p.items.forEach(([label, s], k) => {
          const y = colY + 66 + k * 26;
          ctx.fillStyle = SIGN[s]; ctx.beginPath(); ctx.arc(cx + 20, y - 4, 2.5, 0, Math.PI * 2); ctx.fill();
          U.text(ctx, label, cx + 30, y, { color: s && i === 2 ? SIGN[s] : C.ink, size: 13.5, sans: true, weight: 400 });
          const tw = ctx.measureText(label).width;
          if (s) U.text(ctx, s === "-" ? "−" : s, cx + colW - 16, y, { color: SIGN[s], size: 12, align: "right" });
          pos[`${i}:${k}`] = [cx + 30 + tw + 8, y - 4];
        });
        ctx.globalAlpha = 1;
      });

      // general lanes across all phases
      const gy = h * 0.6, lh = (h * 0.34) / GEN.length;
      ctx.globalAlpha = 0.35 + gen * 0.65;
      U.text(ctx, "GENERAL · ACT IN EVERY PHASE", x0, gy - 12, { color: C.mute, size: 10.5 });
      ctx.globalAlpha = 1;
      GEN.forEach(([name, s, sub], k) => {
        const y = gy + 14 + k * lh, col = SIGN[s];
        ctx.globalAlpha = 0.25 + gen * 0.75;
        U.text(ctx, name, x0, y + 4, { color: C.ink, size: 12.5, sans: true, weight: 600 });
        U.text(ctx, sub, x0, y + 18, { color: C.faint, size: 9.5 });
        const lx = x0 + w * 0.24;
        ctx.strokeStyle = U.rgba(col.length === 7 ? col : "#8b919c", 0.35); ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(x1, y); ctx.stroke();
        for (let j = 0; j < 14; j++) {
          const u = (t * 0.05 + j / 14 + k * 0.07) % 1;
          ctx.fillStyle = col; ctx.fillRect(U.lerp(lx, x1, u) - 1.5, y - 1.5, 3, 3);
        }
        U.text(ctx, s === "-" ? "−" : s, x1, y - 6, { color: col, size: 11, align: "right" });
        ctx.globalAlpha = 1;
        pos[`g${k}`] = (x) => [x, y];
      });
      // phase boundaries through the lanes
      [0.333, 0.466].forEach((u) => { ctx.strokeStyle = "#1e2228"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(u), colY); ctx.lineTo(X(u), h * 0.97); ctx.stroke(); ctx.setLineDash([]); });

      // competition: tug lines between a phase factor and a general lane
      if (pull > 0.02) {
        ctx.globalAlpha = pull;
        PULLS.forEach((q, i) => {
          const px = X((PH[q.at].from + PH[q.at].to) / 2);
          const end = (e, dx) => (e[0] === "item" ? pos[`${e[1]}:${e[2]}`] : pos[`g${e[1]}`](px + dx));
          const [ax, ay] = end(q.a, -18), [bx, by] = end(q.b, 18);
          const mid = 0.5 + 0.14 * Math.sin(t * 2 + i * 1.7);
          const kx = U.lerp(ax, bx, mid), ky = U.lerp(ay, by, mid);
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = C.green; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(kx, ky); ctx.stroke();
          ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(bx, by); ctx.stroke();
          ctx.lineWidth = 1;
          ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(ax, ay, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(bx, by, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(kx, ky, 4.5, 0, Math.PI * 2); ctx.fill();
          U.pill(ctx, q.text, kx + 10, ky, { color: C.ink, border: "#3a3f48", size: 10, align: "left" });
        });
        U.text(ctx, "+ pulls toward leaving   − pulls toward staying", x0, h * 0.985, { color: C.faint, size: 9.5 });
        U.text(ctx, "hypothesized competition", x1, h * 0.985, { color: C.faint, size: 9.5, align: "right" });
        ctx.globalAlpha = 1;
      }
    },
  };
};
