// 07 · From one storm to many. Real data: NHC best tracks, wind swaths and the block groups
// under mandatory evacuation orders for 17 hurricanes (2019–2024).
// Step 0: Hurricane Ian in focus. Step 1: all storms play in time order. Step 2: compare.
ANIM.events = (ctx, api) => {
  const D = window.EVENTS, E = D.events;
  const cat = (kt) => (kt < 34 ? "#7f8794" : kt < 64 ? "#7fb0e0" : kt < 83 ? "#fde7a0" : kt < 96 ? "#f8c26b" : kt < 113 ? "#f2994a" : kt < 137 ? "#e8743b" : "#d94848");
  const catOf = (c) => (c === "TS" ? 50 : [0, 70, 90, 105, 125, 140][+c] || 50);
  // block-group colour by distance to the track: near = hot, far = cool
  // block-group colour by evacuation zone, normalised to a rank (0 = most exposed)
  const RAMP = ["#ffd166", "#f2994a", "#e5484d", "#b5179e", "#7209b7", "#3a0ca3"];
  const OTHER = "#5d636e";
  function zoneRank(z) {
    if (/^Phase I$/.test(z)) return 0; if (/^Phase II$/.test(z)) return 1; if (/^Phase III$/.test(z)) return 2;
    let m = z.match(/^Zip-Zone (Coastal|[A-C])$/); if (m) return m[1] === "Coastal" ? 0 : " ABC".indexOf(m[1]);
    m = z.match(/^Zone (\d)$/); if (m) return +m[1] - 1;
    m = z.match(/^Cat (\d)/); if (m) return Math.max(0, +m[1] - 2);
    m = z.match(/^([A-F])([A-F]|\/[A-F])?$/); if (m) return "ABCDEF".indexOf(m[1]);
    return -1;
  }
  const zoneCol = (z) => { const r = zoneRank(z); return r < 0 ? OTHER : RAMP[Math.min(r, RAMP.length - 1)]; };
  // legend entries for one event: its zone labels in rank order
  const shortZ = (z) => z.replace("Zip-Zone ", "").replace(" Zone", "").replace("Zone ", "");
  function legendOf(e) {
    const seen = new Map();
    Object.keys(e.zones).forEach((z) => { const r = zoneRank(z); if (r >= 0 && !/[\/]|^[A-F]{2}$/.test(z) && !seen.has(r)) seen.set(r, shortZ(z)); });
    return [...seen].sort((a, b) => a[0] - b[0]).map(([r, l]) => [l, RAMP[Math.min(r, RAMP.length - 1)]]);
  }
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
      if (step === 2) {
        // step 3 is an explanation only
        const cx = w * 0.08, a2 = U.clamp((t - playAt) * 1.5);
        ctx.globalAlpha = a2;
        U.text(ctx, "WHY COMPARE", cx, h * 0.24, { color: C.teal, size: 11 });
        U.text(ctx, "Across states · hurricanes · evacuation phases", cx, h * 0.24 + 36, { color: C.ink, size: 26, sans: true, weight: 600 });
        const L = [
          [C.ink, "Stable", "mechanisms that act the same way in every storm and phase"],
          [C.red, "Competing", "mechanisms that pull toward leaving and staying at once"],
          [C.teal, "Reinforcing", "mechanisms that push in the same direction"],
        ];
        L.forEach(([c, k, v], i) => {
          const y = h * 0.42 + i * 64, ai = U.clamp((t - playAt) * 1.5 - 0.3 - i * 0.25);
          ctx.globalAlpha = ai;
          ctx.fillStyle = c; ctx.fillRect(cx, y - 18, 3, 40);
          U.text(ctx, k, cx + 18, y, { color: c, size: 18, sans: true, weight: 600 });
          U.text(ctx, v, cx + 18, y + 22, { color: C.mute, size: 14, sans: true, weight: 400 });
        });
        ctx.globalAlpha = 1;
        return;
      }
      const mw = w * 0.64, mh = h * 0.86, my0 = h * 0.02;
      const P = ([lon, lat]) => [mw / 2 + (lon - cam.x) * COSY * cam.s, my0 + mh / 2 - (lat - cam.y) * cam.s];

      // ---------- which event is in focus ----------
      // step 1: every storm is shown; the focus cycles through them in time order
      const per = 1.8, cyc = Math.floor((t - playAt) / per), played = E.length;
      if (step === 0) focus = IAN;
      else focus = hoverRow >= 0 ? hoverRow : cyc % E.length;
      const target = step === 1 ? camFor(ALL, mw, mh) : camFor(E[focus].box, mw, mh);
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
          const c = e.cbg[i]; ctx.fillStyle = zoneCol(c.z);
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
      const local = step === 1 && hoverRow < 0 ? (t - playAt - cyc * per) / per : since / 3;
      drawSwath(fe, 1);
      drawCbg(fe, U.clamp(local * 1.6), 0.95);
      const head = drawTrack(fe, U.clamp(local * 1.3), 1, 2.6);
      if (local < 0.8) { ctx.strokeStyle = U.rgba(C.ink, 0.6); ctx.beginPath(); ctx.arc(head[0], head[1], 7 + 3 * Math.sin(t * 6), 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();

      // map caption + legend
      U.text(ctx, `${fe.name} ${fe.year} · ${fe.state}`, 8, 18, { color: C.ink, size: 15, sans: true, weight: 600 });
      U.text(ctx, `Cat ${fe.cat} · landfall ${fe.landfall} · ${fe.cbg.length.toLocaleString()} proxy block groups`, 8, 36, { color: C.mute, size: 10.5 });
      const ly = h * 0.94;
      const lg = legendOf(fe), zw = 48;
      U.text(ctx, fe.state === "LA" ? "evacuation phase" : "evacuation zone", 8, ly, { color: C.faint, size: 9.5 });
      lg.forEach(([l, c], i) => { ctx.fillStyle = c; ctx.fillRect(110 + i * zw, ly - 8, zw - 2, 8); U.text(ctx, l, 110 + i * zw, ly + 12, { color: C.faint, size: 9 }); });
      U.text(ctx, "most exposed →", 110, ly - 14, { color: C.faint, size: 8.5 });
      [["TS", 50], ["Cat 1", 70], ["Cat 3", 105], ["Cat 4", 125]].forEach(([l, k], i) => {
        const x = 120 + lg.length * zw + 24 + i * 60; ctx.fillStyle = cat(k); ctx.fillRect(x, ly - 5, 16, 3); U.text(ctx, l, x + 20, ly, { color: C.faint, size: 9.5 });
      });

      // ---------- right panel ----------
      const px = mw + 24, pw = w - px - 4;
      rows.length = 0;
      if (step === 0) {
        const items = [["Category", fe.cat], ["Landfall", fe.landfall], ["Warning lead", `${fe.lead} days`], ["Deaths", fe.deaths], ["Cost (CPI-adj.)", `$${fe.cost.toFixed(1)}B`], ["Order-proxy CBGs", fe.cbg.length.toLocaleString()]];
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
        const cols = [["lead", "lead days", 7], ["cbg", "CBGs", 2200], ["cost", "cost $B", 120]];
        const nameW = 132, bw = (pw - nameW) / cols.length - 8;
        const shownN = step === 1 ? played : E.length;
        const acc = E.slice(0, shownN).reduce((s, e) => s + e.cbg.length, 0);
        U.text(ctx, `${shownN} hurricanes · ${new Set(E.slice(0, shownN).map((e) => e.state)).size} states`, px, 24, { color: C.ink, size: 15, sans: true, weight: 600 });
        U.text(ctx, `${acc.toLocaleString()} block groups in the order proxy`, px, 42, { color: C.mute, size: 10.5 });
        cols.forEach(([, l], j) => U.text(ctx, l, px + nameW + j * (bw + 8), top - 8, { color: C.faint, size: 9.5 }));
        hoverRow = -1;
        E.forEach((e, i) => {
          if (i >= shownN) return;
          const y = top + i * rh;
          const over = mouse.x > px - 6 && mouse.x < w && mouse.y > y && mouse.y < y + rh;
          if (over) hoverRow = i;
          rows.push(i);
          const on = i === focus;
          if (on) { ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fillRect(px - 6, y, pw + 6, rh - 2); }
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
