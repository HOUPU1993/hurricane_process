// Home: a rotating point-cloud person. Motivations pull on the head through threads;
// each pull moves the STAY / LEAVE meter and writes a line to the console.
ANIM.hero = (ctx, api) => {
  const R = U.rng(11);
  const pts = [];
  const add = (x, y, z, part) => pts.push({ x, y, z, part });
  // cranium (ellipsoid surface)
  for (let i = 0; i < 1300; i++) {
    const u = R() * 2 - 1, a = R() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    add(0.6 * r * Math.cos(a), -0.6 + 0.76 * u, 0.68 * r * Math.sin(a), 0);
  }
  // neck
  for (let i = 0; i < 260; i++) {
    const a = R() * Math.PI * 2, y = 0.08 + R() * 0.5;
    add(0.25 * Math.cos(a), y, 0.24 * Math.sin(a), 1);
  }
  // shoulders and chest (boxy superellipse cross-sections)
  for (let i = 0; i < 1500; i++) {
    const y = 0.5 + Math.pow(R(), 0.8) * 1.0, t = U.clamp((y - 0.5) / 0.55);
    const wx = 0.28 + 1.18 * Math.pow(U.smooth(t), 0.55), wz = 0.24 + 0.24 * t;
    const a = R() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    add(wx * Math.sign(c) * Math.pow(Math.abs(c), 0.45), y, wz * Math.sign(s) * Math.pow(Math.abs(s), 0.6), 2);
  }

  // motivations: label, normalized label position, attach angle on the head, colour, side (+1 leave / -1 stay)
  const M = [
    ["Evacuation order", [0.86, 0.12], -55, C.amber, 1], ["Storm track", [0.93, 0.27], -20, C.amber, 1],
    ["Flooding", [0.94, 0.42], 5, C.red, 1], ["Power outage", [0.92, 0.57], 25, C.violet, 1],
    ["House damage", [0.88, 0.72], 40, C.teal, 1], ["Neighbors leaving", [0.66, 0.05], -80, C.amber, 1],
    ["Past experience", [0.14, 0.12], -125, C.ink, -1], ["Home insurance", [0.07, 0.27], -160, C.ink, -1],
    ["Long tenure", [0.06, 0.42], 175, C.ink, -1], ["False alarms", [0.08, 0.57], 155, C.ink, -1],
    ["Traffic", [0.12, 0.72], 140, C.ink, -1], ["Pets / family", [0.34, 0.05], -100, C.ink, -1],
  ].map(([label, pos, deg, color, side]) => {
    const a = (deg * Math.PI) / 180;
    return { label, pos, color, side, ax: 0.6 * Math.cos(a), ay: -0.6 + 0.76 * Math.sin(a), pull: 0, box: null };
  });

  let yaw = 0, pitch = 0, active = -1, nextAt = 0, score = 0, shown = 0, hover = -1;
  const log = [];
  const proj = new Float32Array(pts.length * 3);

  // Illustrative logit coefficients (beta, SE) per motivation, same order as M.
  const COEF = [[0.48, 0.07], [0.31, 0.06], [0.52, 0.09], [0.27, 0.08], [0.39, 0.1], [0.22, 0.07],
    [-0.18, 0.06], [-0.12, 0.07], [-0.25, 0.05], [-0.21, 0.08], [-0.09, 0.06], [-0.15, 0.09]];
  const erfc = (x) => { const t = 1 / (1 + 0.3275911 * x); return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x); };
  const pval = (b, se) => erfc(Math.abs(b / se) / Math.SQRT2);
  const fmtP = (p) => (p < 0.001 ? "<0.001 ***" : `${p.toFixed(3)} ${p < 0.01 ? "**" : p < 0.05 ? "*" : ""}`);

  function pick(i) {
    if (i === active) return;
    active = i;
    const m = M[i], [b, se] = COEF[i];
    score = score * 0.8 + b * 1.6;
    const sign = b >= 0 ? "+" : "−";
    log.push({ s: `${m.label.padEnd(18)} ${(sign + Math.abs(b).toFixed(2)).padEnd(8)}${se.toFixed(2).padEnd(7)}${fmtP(pval(b, se))}`, c: b > 0 ? m.color : C.mute, t: 0 });
    if (log.length > 4) log.shift();
  }

  return {
    draw(t, dt) {
      const { w, h, mouse } = api;
      const s = Math.min(w * 0.3, h * 0.235), cx = w * 0.5, cy = h * 0.4;
      // hover over a label takes control; otherwise cycle
      hover = M.findIndex((m) => m.box && mouse.x > m.box[0] && mouse.x < m.box[0] + m.box[2] && Math.abs(mouse.y - m.box[1]) < 12);
      if (hover >= 0) { pick(hover); nextAt = t + 2; }
      else if (t > nextAt) { let n; do n = Math.floor(Math.random() * M.length); while (n === active); pick(n); nextAt = t + 1.7; }
      M.forEach((m, i) => (m.pull = U.follow(m.pull, i === active ? 1 : 0, dt, 0.3)));
      shown = U.follow(shown, Math.tanh(score), dt, 0.5);
      const ty = mouse.in ? ((mouse.x / w) - 0.5) * 1.2 : Math.sin(t * 0.25) * 0.5;
      const tp = mouse.in ? ((mouse.y / h) - 0.5) * 0.3 : 0.05;
      yaw = U.follow(yaw, ty, dt, 0.6); pitch = U.follow(pitch, tp, dt, 0.6);

      // project
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const am = M[active];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const breathe = 1 + 0.008 * Math.sin(t * 1.4 + p.y * 3);
        let x = p.x * breathe, y = p.y, z = p.z * breathe;
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const f = 3.4 / (3.4 + z2);
        let sx = cx + x1 * s * f, sy = cy + y2 * s * f;
        // pull toward the active label
        if (am && am.pull > 0.02 && p.part === 0) {
          const d2 = (p.x - am.ax) ** 2 + (p.y - am.ay) ** 2;
          const k = am.pull * Math.exp(-d2 / 0.06) * 0.16;
          sx += (am.pos[0] * w - sx) * k; sy += (am.pos[1] * h - sy) * k;
        }
        proj[i * 3] = sx; proj[i * 3 + 1] = sy; proj[i * 3 + 2] = z2;
      }

      // threads
      for (const m of M) {
        const x1 = m.ax * cyw, z1 = -m.ax * syw, y2 = m.ay * cp - z1 * sp, z2 = m.ay * sp + z1 * cp, f = 3.4 / (3.4 + z2);
        const hx = cx + x1 * s * f, hy = cy + y2 * s * f, lx = m.pos[0] * w, ly = m.pos[1] * h;
        const ctrl = [(hx + lx) / 2, (hy + ly) / 2 + 40 * (1 - m.pull)];
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(ctrl[0], ctrl[1], lx, ly);
        ctx.strokeStyle = m.pull > 0.3 ? U.rgba(m.color === C.ink ? "#c9ccd2" : m.color, 0.35 + m.pull * 0.6) : U.rgba(C.mute, 0.18);
        ctx.lineWidth = 0.7 + m.pull * 1.4; ctx.stroke();
        if (m.pull > 0.3) {
          for (let k = 0; k < 5; k++) {
            const q = U.quad([lx, ly], ctrl, [hx, hy], (t * 0.6 + k / 5) % 1);
            ctx.fillStyle = m.color; ctx.globalAlpha = m.pull; ctx.fillRect(q[0] - 1.2, q[1] - 1.2, 2.4, 2.4); ctx.globalAlpha = 1;
          }
        }
      }

      // points
      for (let i = 0; i < pts.length; i++) {
        const z = proj[i * 3 + 2], y = pts[i].y;
        let a = 0.2 + 0.65 * U.clamp((0.8 - z) / 1.6);
        if (y > 1.1) a *= U.clamp(1 - (y - 1.1) / 0.4);
        ctx.fillStyle = `rgba(230,232,236,${a.toFixed(3)})`;
        const r = z < 0 ? 1.5 : 1.1;
        ctx.fillRect(proj[i * 3] - r / 2, proj[i * 3 + 1] - r / 2, r, r);
      }

      // labels
      for (const m of M) {
        const on = m.pull > 0.4, col = m.color === C.ink ? "#c9ccd2" : m.color;
        const lx = m.pos[0] * w, ly = m.pos[1] * h;
        const wd = U.pill(ctx, m.label, lx, ly, { color: on ? col : C.mute, border: on ? col : "#2a2e35" });
        m.box = [lx - wd / 2, ly, wd];
      }

      // decision meter
      const y0 = h * 0.84, x0 = w * 0.33, x1 = w * 0.67, mid = (x0 + x1) / 2;
      ctx.strokeStyle = "#2a2e35"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
      for (let k = 0; k <= 10; k++) { const x = U.lerp(x0, x1, k / 10); ctx.fillStyle = C.faint; ctx.fillRect(x - 0.5, y0 + 5, 1, k % 5 ? 3 : 6); }
      const px = mid + shown * (x1 - x0) / 2;
      ctx.fillStyle = shown > 0 ? C.amber : "#c9ccd2"; ctx.beginPath(); ctx.arc(px, y0, 5.5, 0, Math.PI * 2); ctx.fill();
      U.text(ctx, "STAY", x0 - 12, y0 + 4, { align: "right", color: C.mute });
      U.text(ctx, "LEAVE", x1 + 12, y0 + 4, { color: C.amber });

      // console
      log.forEach((l, i) => {
        l.t += dt;
        const chars = Math.floor(l.t * 70);
        const age = log.length - 1 - i;
        ctx.globalAlpha = Math.max(0.12, 1 - age * 0.2);
        U.text(ctx, l.s.slice(0, chars), 8, h - 12 - (log.length - 1 - i) * 15, { color: l.c, size: 10.5 });
      });
      ctx.globalAlpha = 1;
      U.text(ctx, "logit P(leave) · illustrative coefficients · hover a label", 8, 16, { color: C.faint, size: 10.5 });
      U.text(ctx, "motivation".padEnd(18) + " " + "β".padEnd(8) + "SE".padEnd(7) + "p", 8, h - 12 - 4 * 15, { color: C.faint, size: 10.5 });

      // crosshair
      if (mouse.in) {
        ctx.strokeStyle = U.rgba(C.mute, 0.25); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(mouse.x - 8, mouse.y); ctx.lineTo(mouse.x + 8, mouse.y); ctx.moveTo(mouse.x, mouse.y - 8); ctx.lineTo(mouse.x, mouse.y + 8); ctx.stroke();
        U.text(ctx, `${Math.round(mouse.x)}, ${Math.round(mouse.y)}`, mouse.x + 10, mouse.y - 8, { color: C.faint, size: 9.5 });
      }
    },
  };
};
