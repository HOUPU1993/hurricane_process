// 07 · From one storm to many. Real data: NHC best tracks, wind swaths and the block groups
// under mandatory evacuation orders for 17 hurricanes (2019–2024).
// Step 0: Hurricane Ian in focus. Step 1: all storms play in time order. Step 2: compare.
ANIM.events = (ctx, api) => {
  const D = window.EVENTS, E = D.events;
  const cat = (kt) => (kt < 34 ? "#7f8794" : kt < 64 ? "#7fb0e0" : kt < 83 ? "#fde7a0" : kt < 96 ? "#f8c26b" : kt < 113 ? "#f2994a" : kt < 137 ? "#e8743b" : "#d94848");
  const catOf = (c) => (c === "TS" ? 50 : [0, 70, 90, 105, 125, 140][+c] || 50);
  // block-group colour by distance to the track: near = hot, far = cool
  const RAMP = ["#ffd166", "#f2994a", "#e5484d", "#b5179e", "#7209b7", "#3a0ca3"];
  const distCol = (d) => RAMP[Math.min(RAMP.length - 1, Math.floor(d / 25))];
  const IAN = E.findIndex((e) => e.name === "Ian");
  const TOTAL = E.reduce((s, e) => s + e.cbg.length, 0);
  const COSY = Math.cos((31 * Math.PI) / 180);

  // bounds of each event (CBGs + landfall part of track) and of everything
  const bbox = (pts) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [999, 999, -999, -999]);
  E.forEach((e) => {
    const p = e.cbg.flatMap((c) => c.r.flat());
    e.box = bbox(p.length ? p : e.track);
    e.cbg.forEach((c) => (c.c = c.r.length ? c.r[0].reduce((a, q) => [a[0] + q[0] / c.r[0].length, a[1] + q[1] / c.r[0].length], [0, 0]) : [0, 0]));
    e.cbg.sort((a, b) => a.d - b.d);
  });
  const ALL = [-98.5, 24.3, -74.5, 37.2];

  const cam = { x: (ALL[0] + ALL[2]) / 2, y: (ALL[1] + ALL[3]) / 2, s: 1 };
  let focus = IAN, hoverRow = -1, playAt = 0, lastStep = -1;
  const rows = [];

  function camFor(box, w, h) {
    const pad = 1.25, bw = Math.max(4.5, (box[2] - box[0]) * pad + 0.6) * COSY, bh = Math.max(3.6, (box[3] - box[1]) * pad + 0.6);
    return { x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, s: Math.min(w / bw, h / bh) };
  }

  return {
    draw(t, dt) {
      const { w, h, step, mouse } = api;
      if (step !== lastStep) { lastStep = step; playAt = t; }
      const mw = w * 0.64, mh = h * 0.86, my0 = h * 0.02;
      const P = ([lon, lat]) => [mw / 2 + (lon - cam.x) * COSY * cam.s, my0 + mh / 2 - (lat - cam.y) * cam.s];

      // ---------- which event is in focus ----------
      const per = 1.6, played = step === 1 ? Math.min(E.length, Math.floor((t - playAt) / per) + 1) : E.length;
      if (step === 0) focus = IAN;
      else if (step === 1) focus = hoverRow >= 0 ? hoverRow : played - 1;
      else focus = hoverRow >= 0 ? hoverRow : Math.floor((t - playAt) / 3.2) % E.length;
      const target = step === 1 && hoverRow < 0 ? camFor(ALL, mw, mh) : camFor(E[focus].box, mw, mh);
      cam.x = U.follow(cam.x, target.x, dt, 0.6); cam.y = U.follow(cam.y, target.y, dt, 0.6);
      cam.s = Math.exp(U.follow(Math.log(cam.s), Math.log(target.s), dt, 0.6));

      // ---------- base map ----------
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, mw, h * 0.84); ctx.clip();
      ctx.fillStyle = "#0e1013"; ctx.strokeStyle = "#2a2e35"; ctx.lineWidth = 0.8;
      D.states.forEach((s) => s.r.forEach((r) => {
        ctx.beginPath(); r.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
      }));

      // ---------- events ----------
      const drawTrack = (e, prog, alpha, lw) => {
        const tr = e.track, n = Math.max(1, Math.floor(prog * (tr.length - 1)));
        ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.globalAlpha = alpha;
        for (let i = 1; i <= n && i < tr.length; i++) {
          const a = P(tr[i - 1]), b = P(tr[i]);
          ctx.strokeStyle = cat(tr[i][2]); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        return P(tr[Math.min(n, tr.length - 1)]);
      };
      const drawSwath = (e, alpha) => {
        [34, 50, 64].forEach((k, j) => (e.swath[k] || []).forEach((r) => {
          ctx.beginPath(); r.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
          ctx.fillStyle = `rgba(139,145,156,${alpha * [0.025, 0.035, 0.05][j]})`; ctx.fill();
        }));
      };
      const drawCbg = (e, frac, alpha) => {
        const n = Math.floor(frac * e.cbg.length);
        ctx.globalAlpha = alpha;
        for (let i = 0; i < n; i++) {
          const c = e.cbg[i]; ctx.fillStyle = distCol(c.d);
          c.r.forEach((r) => { ctx.beginPath(); r.forEach((q, k) => { const [x, y] = P(q); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); });
        }
        ctx.globalAlpha = 1;
      };

      const since = t - playAt;
      E.forEach((e, i) => {
        if (i === focus) return;
        const shown = step === 0 ? false : step === 1 ? i < played : true;
        if (!shown) return;
        drawCbg(e, 1, step === 1 ? 0.35 : 0.22);
        drawTrack(e, 1, step === 1 ? 0.35 : 0.22, 1.2);
      });
      // focus event on top
      const fe = E[focus];
      const local = step === 1 && hoverRow < 0 ? (t - playAt - (played - 1) * per) / per : since / 3;
      drawSwath(fe, 1);
      drawCbg(fe, U.clamp(local * 1.6), 0.95);
      const head = drawTrack(fe, U.clamp(local * 1.3), 1, 2.6);
      if (local < 0.8) { ctx.strokeStyle = U.rgba(C.ink, 0.6); ctx.beginPath(); ctx.arc(head[0], head[1], 7 + 3 * Math.sin(t * 6), 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();

      // map caption + legend
      U.text(ctx, `${fe.name} ${fe.year} · ${fe.state}`, 8, 18, { color: C.ink, size: 15, sans: true, weight: 600 });
      U.text(ctx, `Cat ${fe.cat} · landfall ${fe.landfall} · ${fe.cbg.length.toLocaleString()} block groups under mandatory orders`, 8, 36, { color: C.mute, size: 10.5 });
      const ly = h * 0.94;
      U.text(ctx, "distance to track", 8, ly, { color: C.faint, size: 9.5 });
      RAMP.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(110 + i * 26, ly - 8, 24, 8); });
      U.text(ctx, "0", 110, ly + 12, { color: C.faint, size: 9 }); U.text(ctx, "150 km", 110 + 6 * 26, ly + 12, { color: C.faint, size: 9, align: "right" });
      [["TS", 50], ["Cat 1", 70], ["Cat 3", 105], ["Cat 4", 125]].forEach(([l, k], i) => {
        const x = 300 + i * 60; ctx.fillStyle = cat(k); ctx.fillRect(x, ly - 5, 16, 3); U.text(ctx, l, x + 20, ly, { color: C.faint, size: 9.5 });
      });

      // ---------- right panel ----------
      const px = mw + 24, pw = w - px - 4;
      rows.length = 0;
      if (step === 0) {
        const items = [["Category", fe.cat], ["Landfall", fe.landfall], ["Warning lead", `${fe.lead} days`], ["Deaths", fe.deaths], ["Cost (CPI-adj.)", `$${fe.cost.toFixed(1)}B`], ["Mandatory-order CBGs", fe.cbg.length.toLocaleString()]];
        U.text(ctx, "HURRICANE IAN · ANALYZED", px, 24, { color: C.amber, size: 10.5 });
        items.forEach(([k, v], i) => {
          const y = 62 + i * 46, a = U.clamp(since * 2 - i * 0.25);
          ctx.globalAlpha = a;
          U.text(ctx, k, px, y, { color: C.faint, size: 10 });
          U.text(ctx, String(v), px, y + 22, { color: C.ink, size: 20, sans: true, weight: 600 });
          ctx.globalAlpha = 1;
        });
        const ph = [["Phase I · pre", fe.phases[0], "#8b919c"], ["Phase II · during", fe.phases[1], C.red], ["Phase III · post", fe.phases[2], C.amber]];
        ph.forEach(([l, v, c], i) => {
          const y = 62 + 6 * 46 + 10 + i * 20;
          ctx.fillStyle = c; ctx.fillRect(px, y - 7, 3, 9);
          U.text(ctx, l, px + 10, y, { color: C.mute, size: 10 }); U.text(ctx, v.replace("_", " → "), px + pw, y, { color: C.mute, size: 10, align: "right" });
        });
      } else {
        // event table
        const top = 66, rh = Math.min(26, (h * 0.86 - top) / E.length);
        const cols = step === 2 ? [["lead", "lead days", 7], ["cbg", "CBGs", 2200], ["cost", "cost $B", 120]] : [["cbg", "CBGs under orders", 2200]];
        const nameW = 132, bw = (pw - nameW) / cols.length - 8;
        const shownN = step === 1 ? played : E.length;
        const acc = E.slice(0, shownN).reduce((s, e) => s + e.cbg.length, 0);
        U.text(ctx, `${shownN} hurricanes · ${new Set(E.slice(0, shownN).map((e) => e.state)).size} states`, px, 24, { color: C.ink, size: 15, sans: true, weight: 600 });
        U.text(ctx, `${acc.toLocaleString()} block groups under mandatory orders`, px, 42, { color: C.mute, size: 10.5 });
        cols.forEach(([, l], j) => U.text(ctx, l, px + nameW + j * (bw + 8), top - 8, { color: C.faint, size: 9.5 }));
        hoverRow = -1;
        E.forEach((e, i) => {
          if (i >= shownN) return;
          const y = top + i * rh;
          const over = mouse.x > px - 6 && mouse.x < w && mouse.y > y && mouse.y < y + rh;
          if (over) hoverRow = i;
          rows.push(i);
          const on = i === focus;
          if (on) { ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(px - 6, y, pw + 6, rh - 2); }
          ctx.fillStyle = cat(catOf(e.cat)); ctx.beginPath(); ctx.arc(px, y + rh / 2, 3, 0, Math.PI * 2); ctx.fill();
          U.text(ctx, `${e.year} ${e.name}`, px + 9, y + rh / 2 + 4, { color: on ? C.ink : C.mute, size: 11 });
          U.text(ctx, e.state, px + nameW - 10, y + rh / 2 + 4, { color: C.faint, size: 9.5, align: "right" });
          cols.forEach(([key, , max], j) => {
            const v = key === "cbg" ? e.cbg.length : e[key], x = px + nameW + j * (bw + 8);
            ctx.fillStyle = "#15171b"; ctx.fillRect(x, y + rh / 2 - 3, bw, 6);
            ctx.fillStyle = on ? C.ink : key === "cbg" ? C.amber : key === "lead" ? C.teal : C.red;
            ctx.globalAlpha = on ? 1 : 0.7; ctx.fillRect(x, y + rh / 2 - 3, bw * Math.min(1, v / max), 6); ctx.globalAlpha = 1;
          });
        });
      }
      // timeline 2019–2024 under the map
      const tx0 = 8, tx1 = mw - 8, ty = h * 0.865;
      ctx.strokeStyle = "#23272e"; ctx.beginPath(); ctx.moveTo(tx0, ty); ctx.lineTo(tx1, ty); ctx.stroke();
      for (let y = 2019; y <= 2025; y++) { const x = U.lerp(tx0, tx1, (y - 2019) / 6); ctx.fillStyle = "#3a3f48"; ctx.fillRect(x, ty - 3, 1, 6); if (y < 2025) U.text(ctx, String(y), x + 3, ty + 14, { color: C.faint, size: 9 }); }
      E.forEach((e, i) => {
        const dd = new Date(e.landfall), u = (dd.getFullYear() - 2019 + (dd.getMonth() + dd.getDate() / 31) / 12) / 6;
        const x = U.lerp(tx0, tx1, u), shown = step === 0 ? i === IAN : step === 1 ? i < played : true;
        if (!shown) return;
        const r = 2.5 + Math.sqrt(e.cbg.length) / 10;
        ctx.fillStyle = i === focus ? C.ink : cat(catOf(e.cat)); ctx.globalAlpha = i === focus ? 1 : 0.6;
        ctx.beginPath(); ctx.arc(x, ty, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      });
    },
  };
};
