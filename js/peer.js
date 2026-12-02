// Visual summary of the peer-evacuation-pressure abstract (UF AI & Cities Symposium).
// Four stages on one co-presence network: data → aggregated proxies → GNN → GNNExplainer.
window.PeerViz = (canvas, stepsEl) => {
  const ctx = canvas.getContext("2d");
  const DPR = Math.min(2, devicePixelRatio || 1);
  const STAGES = [
    { key: "Co-presence network", note: "Mobile phone traces → who was near whom, before landfall" },
    { key: "Aggregated proxies", note: "Direct (1-hop), indirect (2-hop) and time-varying share of evacuated peers" },
    { key: "Graph neural network", note: "Messages pass along ties to learn a network representation (GraphSAGE)" },
    { key: "GNNExplainer", note: "Which substructures carry the pressure that explains the decision?" },
  ];
  const R = U.rng(41);
  const N = 70;
  const nodes = Array.from({ length: N }, (_, i) => {
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 0.95;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, t: Infinity, nb: [] };
  });
  const focal = 0; nodes[0].x = 0.05; nodes[0].y = 0.02;
  const edges = [];
  nodes.forEach((a, i) => {
    const near = nodes.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 4);
    near.forEach(([j]) => { if (!a.nb.includes(j)) { a.nb.push(j); nodes[j].nb.push(i); edges.push([i, j]); } });
  });
  // evacuation spreads with a threshold rule (Valente 1996); seeds near the coast (left)
  nodes.forEach((n, i) => { if (n.x < -0.6 && R() < 0.6) n.t = R() * 1.5; });
  for (let it = 0; it < 30; it++) nodes.forEach((n, i) => {
    if (i === focal) return;
    const ev = n.nb.map((j) => nodes[j].t).filter((t) => t < Infinity).sort((p, q) => p - q);
    const need = Math.max(1, Math.round(n.nb.length * 0.34));
    if (ev.length >= need) n.t = Math.min(n.t, ev[need - 1] + 0.6 + R() * 0.6);
  });
  const hop1 = new Set(nodes[focal].nb), hop2 = new Set();
  hop1.forEach((j) => nodes[j].nb.forEach((k) => { if (k !== focal && !hop1.has(k)) hop2.add(k); }));
  let tMax = Math.max(...nodes.filter((n) => n.t < Infinity).map((n) => n.t));
  // make sure the focal neighbourhood evacuates in time for the story
  hop2.forEach((j) => { if (nodes[j].t === Infinity && R() < 0.75) nodes[j].t = tMax * (0.3 + R() * 0.3); });
  hop1.forEach((j) => { if (nodes[j].t === Infinity || nodes[j].t > tMax * 0.75) nodes[j].t = tMax * (0.45 + R() * 0.3); });
  tMax = Math.max(...nodes.filter((n) => n.t < Infinity).map((n) => n.t));
  nodes[focal].t = tMax * 0.85;
  // explanatory subgraph: a chain of early evacuees reaching the focal node
  const expl = new Set([focal]);
  [...hop1].sort((p, q) => nodes[p].t - nodes[q].t).slice(0, 2).forEach((j) => {
    expl.add(j);
    const k = nodes[j].nb.filter((x) => x !== focal).sort((p, q) => nodes[p].t - nodes[q].t)[0];
    if (k !== undefined) expl.add(k);
  });

  let stage = 0, stageAt = 0, auto = true, raf = 0, last = 0, w = 0, h = 0;
  const btns = STAGES.map((s, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.innerHTML = `<i>${String(i + 1).padStart(2, "0")}</i>${s.key}`;
    b.onclick = () => { auto = false; go(i); };
    stepsEl.append(b);
    return b;
  });
  const noteEl = document.createElement("div"); noteEl.className = "pv-note"; stepsEl.append(noteEl);
  function go(i) { stage = i; stageAt = performance.now() / 1000; btns.forEach((b, j) => b.classList.toggle("on", j === i)); noteEl.textContent = STAGES[i].note; }
  function size() {
    const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
    canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function frame(now) {
    const t = now / 1000, st = t - stageAt;
    if (auto && st > 6) go((stage + 1) % STAGES.length);
    if (!w) size();
    ctx.clearRect(0, 0, w, h);
    const gw = w * 0.62, cx = gw * 0.5, cy = h * 0.5, S = Math.min(gw, h) * 0.46;
    const X = (n) => cx + n.x * S, Y = (n) => cy + n.y * S;
    const clock = ((t * 0.35) % (tMax + 1.5));
    const left = (n) => n.t <= clock;

    // edges
    edges.forEach(([i, j]) => {
      const a = nodes[i], b = nodes[j];
      let col = "rgba(139,145,156,0.22)", lw = 1;
      if (stage === 0) col = `rgba(139,145,156,${0.12 + 0.2 * U.clamp(st * 0.6 - (a.x + 1) * 0.4)})`;
      if (stage === 1 && (i === focal || j === focal)) { col = U.rgba(C.blue, 0.8); lw = 1.6; }
      else if (stage === 1 && (hop1.has(i) && hop2.has(j) || hop1.has(j) && hop2.has(i))) { col = U.rgba(C.blue, 0.35); }
      if (stage === 3) { const on = expl.has(i) && expl.has(j); col = on ? U.rgba(C.amber, 0.95) : "rgba(139,145,156,0.08)"; lw = on ? 2.4 : 1; }
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b), Y(b)); ctx.stroke();
    });
    ctx.lineWidth = 1;
    // GNN message passing: pulses travel toward the focal node, 2 hops then 1 hop
    if (stage === 2) {
      const phase = (st * 0.6) % 2;
      edges.forEach(([i, j]) => {
        let from = null, to = null;
        if (phase < 1) { if (hop2.has(i) && hop1.has(j)) [from, to] = [i, j]; else if (hop2.has(j) && hop1.has(i)) [from, to] = [j, i]; }
        else { if (hop1.has(i) && j === focal) [from, to] = [i, j]; else if (hop1.has(j) && i === focal) [from, to] = [j, i]; }
        if (from === null) return;
        const u = phase % 1, a = nodes[from], b = nodes[to];
        ctx.fillStyle = C.violet; ctx.beginPath(); ctx.arc(U.lerp(X(a), X(b), u), U.lerp(Y(a), Y(b), u), 2.6, 0, Math.PI * 2); ctx.fill();
      });
    }
    // nodes
    nodes.forEach((n, i) => {
      const isF = i === focal, ev = left(n);
      let r = isF ? 7 : 3.4, fill = ev ? C.amber : "#3a3f48";
      if (stage === 1 && !isF && !hop1.has(i) && !hop2.has(i)) fill = ev ? U.rgba(C.amber, 0.25) : "#1e2228";
      if (stage === 3 && !expl.has(i)) fill = ev ? U.rgba(C.amber, 0.2) : "#1e2228";
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(X(n), Y(n), r, 0, Math.PI * 2); ctx.fill();
      if (isF) { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(n), Y(n), r + 4 + Math.sin(t * 3), 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1; }
    });
    U.text(ctx, "focal household", X(nodes[focal]) + 14, Y(nodes[focal]) - 12, { color: C.ink, size: 10.5 });
    U.text(ctx, "● evacuated   ● not yet", 8, h - 10, { color: C.faint, size: 10 });
    U.text(ctx, "coast ←", 8, 16, { color: C.faint, size: 10 });

    // right panel
    const px = gw + 20, pw = w - px - 8;
    const share = (set) => { const a = [...set]; return a.length ? a.filter((j) => left(nodes[j])).length / a.length : 0; };
    U.text(ctx, STAGES[stage].key.toUpperCase(), px, 26, { color: C.mute, size: 10.5 });
    if (stage === 0) {
      U.text(ctx, `${N} households · ${edges.length} co-presence ties`, px, 54, { color: C.ink, size: 14, sans: true, weight: 600 });
      U.text(ctx, "ties inferred from geographic coincidences", px, 74, { color: C.faint, size: 10 });
    }
    if (stage === 1) {
      const rows = [["direct · 1-hop", share(hop1), C.blue], ["indirect · 2-hop", share(hop2), U.rgba(C.blue, 0.6)]];
      rows.forEach(([l, v, c], k) => {
        const y = 56 + k * 40;
        U.text(ctx, l, px, y, { color: C.mute, size: 10.5 });
        ctx.fillStyle = "#15171b"; ctx.fillRect(px, y + 8, pw, 8); ctx.fillStyle = c; ctx.fillRect(px, y + 8, pw * v, 8);
        U.text(ctx, `${Math.round(v * 100)}%`, px + pw, y, { color: C.ink, size: 10.5, align: "right" });
      });
      // time-varying curve of direct share
      const y0 = 190, hh = 70;
      U.text(ctx, "time-varying · direct share", px, y0 - 10, { color: C.mute, size: 10.5 });
      ctx.strokeStyle = "#2a2e35"; ctx.strokeRect(px, y0, pw, hh);
      ctx.strokeStyle = C.blue; ctx.beginPath();
      for (let k = 0; k <= 60; k++) {
        const tt = (k / 60) * (tMax + 1.5), v = [...hop1].filter((j) => nodes[j].t <= tt).length / hop1.size;
        const x = px + (k / 60) * pw, y = y0 + hh - v * hh; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = C.ink; ctx.fillRect(px + (clock / (tMax + 1.5)) * pw - 0.5, y0, 1, hh);
    }
    if (stage === 2) {
      U.text(ctx, "embedding of the focal household", px, 54, { color: C.mute, size: 10.5 });
      for (let k = 0; k < 32; k++) {
        const v = 0.5 + 0.5 * Math.sin(k * 1.7 + Math.floor(st * 0.6) * 0.9 + (k % 5));
        ctx.fillStyle = U.rgba(C.violet, 0.15 + v * 0.8);
        ctx.fillRect(px + (k % 8) * (pw / 8), 66 + Math.floor(k / 8) * 22, pw / 8 - 3, 18);
      }
      U.text(ctx, "→ P(evacuate)", px, 182, { color: C.ink, size: 12 });
    }
    if (stage === 3) {
      U.text(ctx, "influential substructure", px, 54, { color: C.ink, size: 14, sans: true, weight: 600 });
      U.text(ctx, `${expl.size} households · early evacuees`, px, 74, { color: C.faint, size: 10 });
      U.text(ctx, "→ pressure propagation pathway", px, 98, { color: C.amber, size: 11 });
    }
    U.text(ctx, "schematic · illustrative network", w - 8, h - 10, { color: C.faint, size: 9.5, align: "right" });
    raf = requestAnimationFrame(frame);
  }
  go(0);
  return {
    start() { cancelAnimationFrame(raf); w = 0; raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); },
  };
};
