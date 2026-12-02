// 05 / 07 / 08 · Motivation framework as a living graph.
// data-mode="framework": each bullet lights a family.
// data-mode="progress":  tested / in-progress mechanisms per project.
// data-mode="future":    candidate mechanisms still to explore.
ANIM.graph = (ctx, api) => {
  // status: 2 tested, 1 in progress, 0 to explore
  const FAM = [
    { name: "Attachment", color: C.violet, subs: [["emotional ties", 2], ["property · mortgage", 2], ["tenure", 0]] },
    { name: "Risk", color: C.red, subs: [["perceived risk", 0], ["flooding", 2], ["power outage", 2], ["house damage", 2]] },
    { name: "Social", color: C.amber, subs: [["neighbors leaving", 1], ["ties to safer places", 0]] },
    { name: "Experience", color: C.teal, subs: [["past storms", 0], ["false alarms", 0], ["optimistic bias", 0]] },
    { name: "Constraints", color: C.blue, subs: [["traffic", 0], ["household capacity", 0]] },
  ];
  const mode = api.data.mode || "framework";
  // which [family, sub] pairs each bullet highlights (sub = -1 means the whole family)
  const FOCUS = {
    framework: [[[0, -1]], [[1, -1]], [[2, -1]], [[3, -1]], [[4, -1]]],
    progress: [[[0, 0], [0, 1]], [[1, 1], [1, 2], [1, 3]], [[2, 0]]],
    future: [[[3, -1]], [[4, -1]], [[2, 1]]],
  }[mode];
  const glow = FAM.map((f) => f.subs.map(() => 0));
  const fglow = FAM.map(() => 0);
  const flows = [];

  return {
    draw(t, dt) {
      const { w, h, step } = api;
      const cx = w * 0.5, cy = h * 0.5, S = Math.min(w, h * 1.25);
      const focus = FOCUS[Math.min(step, FOCUS.length - 1)] || [];
      const isOn = (fi, si) => focus.some(([f, s]) => f === fi && (s === -1 || s === si));
      FAM.forEach((f, fi) => {
        fglow[fi] = U.follow(fglow[fi], focus.some(([ff]) => ff === fi) ? 1 : 0, dt, 0.3);
        f.subs.forEach((_, si) => (glow[fi][si] = U.follow(glow[fi][si], isOn(fi, si) ? 1 : 0, dt, 0.3)));
      });

      // positions
      const nodes = FAM.map((f, fi) => {
        const a = -Math.PI / 2 + (fi / FAM.length) * Math.PI * 2 + Math.sin(t * 0.2 + fi) * 0.03;
        const fx = cx + Math.cos(a) * S * 0.2, fy = cy + Math.sin(a) * S * 0.2;
        const subs = f.subs.map((_, si) => {
          const spread = 0.55, b = a + (si - (f.subs.length - 1) / 2) * spread + Math.sin(t * 0.5 + si + fi) * 0.02;
          return [fx + Math.cos(b) * S * 0.14, fy + Math.sin(b) * S * 0.14, b];
        });
        return { fx, fy, a, subs };
      });

      // edges
      nodes.forEach((n, fi) => {
        const f = FAM[fi];
        ctx.strokeStyle = fglow[fi] > 0.2 ? U.rgba(f.color, 0.25 + fglow[fi] * 0.4) : "#1e2228";
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(n.fx, n.fy); ctx.stroke();
        n.subs.forEach(([x, y], si) => {
          const g = glow[fi][si];
          ctx.strokeStyle = g > 0.2 ? U.rgba(f.color, 0.3 + g * 0.5) : "#1e2228";
          ctx.beginPath(); ctx.moveTo(n.fx, n.fy); ctx.lineTo(x, y); ctx.stroke();
          if (g > 0.5 && Math.random() < dt * 3) flows.push({ fi, si, u: 0 });
        });
      });
      // signal particles: sub → family → centre
      for (let i = flows.length - 1; i >= 0; i--) {
        const p = flows[i]; p.u += dt * 0.7;
        if (p.u > 1) { flows.splice(i, 1); continue; }
        const n = nodes[p.fi], [sx, sy] = n.subs[p.si];
        const [x, y] = p.u < 0.5 ? [U.lerp(sx, n.fx, p.u * 2), U.lerp(sy, n.fy, p.u * 2)] : [U.lerp(n.fx, cx, p.u * 2 - 1), U.lerp(n.fy, cy, p.u * 2 - 1)];
        ctx.fillStyle = FAM[p.fi].color; ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }

      // centre
      ctx.fillStyle = "#000"; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
      U.text(ctx, "evacuation", cx, cy - 5, { color: C.ink, size: 10.5, align: "center", base: "middle" });
      U.text(ctx, "decision", cx, cy + 8, { color: C.ink, size: 10.5, align: "center", base: "middle" });

      // family + sub nodes
      nodes.forEach((n, fi) => {
        const f = FAM[fi], fg = fglow[fi];
        ctx.fillStyle = "#000"; ctx.strokeStyle = fg > 0.3 ? f.color : "#3a3f48"; ctx.lineWidth = 1 + fg;
        ctx.beginPath(); ctx.arc(n.fx, n.fy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
        ctx.fillStyle = f.color; ctx.globalAlpha = 0.3 + fg * 0.7; ctx.beginPath(); ctx.arc(n.fx, n.fy, 4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        const la = n.a, lx = n.fx - Math.cos(la) * 26, ly = n.fy - Math.sin(la) * 26;
        U.text(ctx, f.name.toUpperCase(), lx, ly, { color: fg > 0.3 ? f.color : C.faint, size: 10, align: Math.cos(la) > 0.3 ? "right" : Math.cos(la) < -0.3 ? "left" : "center", base: "middle" });

        n.subs.forEach(([x, y, b], si) => {
          const [label, status] = f.subs[si], g = glow[fi][si];
          const r = 5 + g * 2.5;
          const showStatus = mode !== "framework";
          if (showStatus && status === 2) { ctx.fillStyle = U.rgba(f.color, 0.4 + g * 0.6); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
          else {
            ctx.fillStyle = "#000"; ctx.strokeStyle = g > 0.3 ? f.color : "#3a3f48";
            if (showStatus && status === 0) ctx.setLineDash([2, 2]);
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
            if (showStatus && status === 1) { ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2); ctx.fill(); }
            if (!showStatus && g > 0.3) { ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill(); }
          }
          if (g > 0.3) {
            ctx.strokeStyle = U.rgba(f.color, 0.4 * g); ctx.beginPath(); ctx.arc(x, y, r + 5 + Math.sin(t * 3) * 2, 0, Math.PI * 2); ctx.stroke();
            if (mode === "future") U.text(ctx, "?", x, y + 1, { color: f.color, size: 10, align: "center", base: "middle" });
          }
          const tx = x + Math.cos(b) * 12, ty = y + Math.sin(b) * 12;
          U.text(ctx, label, tx, ty, { color: g > 0.3 ? C.ink : C.faint, size: 10, align: Math.cos(b) > 0.2 ? "left" : Math.cos(b) < -0.2 ? "right" : "center", base: Math.sin(b) > 0.6 ? "top" : Math.sin(b) < -0.6 ? "bottom" : "middle" });
        });
      });

      if (mode !== "framework") U.text(ctx, "● tested   ◐ in progress   ○ to explore", w - 8, h - 10, { color: C.faint, size: 10, align: "right" });
    },
  };
};
