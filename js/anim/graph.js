// 04 / 06 / 07 · The motivation framework (6 mechanisms) as a radial tree.
// Node colour = direction of the effect on evacuation (+ green, − red, ± amber, ? grey).
// data-mode="framework": bullets light a mechanism; hovering a node sends a crawler through
//                        the 41-paper list and pulls the papers behind that node to the top.
// data-mode="progress":  tested / in-progress nodes for the current projects.
// data-mode="future":    candidate mechanisms still to explore.
ANIM.graph = (ctx, api) => {
  const F = window.FRAMEWORK;
  const mode = api.data.mode || "framework";
  const ROW = 24;
  // Stick insect: long segmented body, six jointed legs and antennae (legs swing via CSS).
  const BUG = `<svg viewBox="0 0 86 30" width="86" height="30"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 9 Q8 4 13 12M2 21 Q8 26 13 16" stroke-width=".8"/>
    <path d="M12 14 L20 14 M21.5 14 L36 14 M37.5 14 L56 14 M57.5 14 L80 14" stroke-width="1.6"/>
    <circle cx="12" cy="14" r="1.8" fill="currentColor" stroke="none"/>
    <path d="M78 14 L85 12" stroke-width="1"/>
    <g class="lg a"><path d="M22 14 L17 6 L11 2" stroke-width=".9"/><path d="M34 14 L33 5 L28 0" stroke-width=".9"/><path d="M50 14 L55 6 L60 1" stroke-width=".9"/></g>
    <g class="lg b"><path d="M22 14 L17 22 L11 28" stroke-width=".9"/><path d="M34 14 L33 23 L28 29" stroke-width=".9"/><path d="M50 14 L55 22 L60 29" stroke-width=".9"/></g>
  </g></svg>`;
  const SIGN = { "+": C.green, "-": C.red, "±": C.amber, "?": C.faint, "": "#3a3f48" };

  // ---------- flatten the tree ----------
  const nodes = [];
  function add(n, depth, mech, parent) {
    const node = { label: n.label || n.short, sign: n.sign, cites: n.cites || {}, depth, mech, parent, kids: [], code: n.code };
    nodes.push(node);
    if (parent) parent.kids.push(node);
    (n.children || []).forEach((c) => add(c, depth + 1, mech, node));
    return node;
  }
  const mechs = F.mechs.map((m, i) => add({ ...m, label: m.short }, 0, i, null));
  const leaves = (n) => (n.kids.length ? n.kids.reduce((s, k) => s + leaves(k), 0) : 1);
  const subtree = (n) => [n, ...n.kids.flatMap(subtree)];
  const find = (mi, label) => subtree(mechs[mi]).find((n) => n.label === label);

  // angular layout: each mechanism gets a sector proportional to its leaves (with a floor)
  const weight = mechs.map((m) => Math.max(4, Math.pow(leaves(m), 0.7) * 2));
  const total = weight.reduce((a, b) => a + b, 0);
  let a0 = -Math.PI / 2;
  mechs.forEach((m, i) => {
    const span = (weight[i] / total) * Math.PI * 2;
    (function place(n, from, to) {
      n.a = (from + to) / 2;
      const L = leaves(n);
      let cur = from;
      n.kids.forEach((k) => { const s = ((to - from) * leaves(k)) / L; place(k, cur, cur + s); cur += s; });
    })(m, a0 + 0.04, a0 + span - 0.04);
    m.from = a0; m.to = a0 + span;
    a0 += span;
  });

  // ---------- focus per bullet ----------
  const FOCUS = {
    framework: mechs.map((m) => subtree(m)),
    progress: [
      [...subtree(find(2, "Tenure length")), ...subtree(find(1, "Mortgage status"))],
      subtree(find(3, "After: impacts at home")),
      subtree(find(4, "Peer evacuation influence")),
    ],
    future: [subtree(mechs[0]).slice(1), subtree(mechs[5]).slice(1), subtree(find(4, "Interregional connections"))],
  }[mode];
  const tested = new Set(mode === "framework" ? [] : [...subtree(find(2, "Tenure length")), ...subtree(find(1, "Mortgage status")), ...subtree(find(3, "After: impacts at home"))]);
  const progressing = new Set(subtree(find(4, "Peer evacuation influence")));
  nodes.forEach((n) => (n.glow = 0));

  // ---------- literature panel (framework mode only) ----------
  let panel = null;
  if (mode === "framework") panel = makePanel();
  function makePanel() {
    const stage = api.el.parentElement;
    api.el.style.width = "78%";
    requestAnimationFrame(() => dispatchEvent(new Event("resize")));
    const box = document.createElement("div");
    box.className = "lit";
    box.innerHTML = `<div class="lit-head"><span>LITERATURE · ${F.refs.length}</span><span class="lit-status"></span></div><div class="lit-list"><div class="lit-bug">${BUG}</div></div>`;
    stage.append(box);
    const list = box.querySelector(".lit-list"), bug = box.querySelector(".lit-bug"), status = box.querySelector(".lit-status");
    const rows = F.refs.map((r, i) => {
      const el = document.createElement("div");
      el.className = "lit-row";
      el.innerHTML = `<b class="sg"></b><span class="lb">${r.label}</span>`;
      el.title = r.title;
      el.style.top = `${i * ROW}px`;
      list.append(el);
      return { r, el };
    });
    let order = [...rows], key = null, run = 0;
    const place = () => order.forEach((x, i) => (x.el.style.top = `${i * ROW}px`));
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const moveBug = (y, ms, carrying) => {
      bug.style.transition = `top ${ms}ms cubic-bezier(.4,0,.2,1)`;
      bug.style.top = `${y}px`;
      bug.classList.toggle("carry", !!carrying);
      return wait(ms);
    };
    const signOf = (s) => (s === "" ? "·" : s.split("").map((c) => (c === "0" ? "n.s." : c)).join("/"));
    return {
      async show(target, title) {
        const k = target ? Object.keys(target).sort().join("|") + title : "";
        if (k === key) return;
        key = k;
        const me = ++run;
        // reset to the alphabetical list
        order = [...rows];
        rows.forEach((x) => { x.el.classList.remove("hit", "dim", "grab"); x.el.querySelector(".sg").textContent = ""; });
        place();
        const hits = rows.filter((x) => target && x.r.key in target);
        bug.classList.add("on");
        bug.classList.remove("carry");
        status.textContent = `crawling “${title}”…`;
        await moveBug(0, 120);
        for (let i = 0; i < hits.length; i++) {
          if (me !== run) return;
          const x = hits[i];
          await moveBug(order.indexOf(x) * ROW, 160 + order.indexOf(x) * 6);
          if (me !== run) return;
          // grab: mark the paper, then carry it up to slot i
          const s = target[x.r.key], sg = x.el.querySelector(".sg");
          sg.textContent = signOf(s);
          sg.dataset.s = s.length === 1 ? s : s ? "mix" : "";
          x.el.classList.add("hit", "grab");
          order.splice(order.indexOf(x), 1);
          order.splice(i, 0, x);
          place();
          await moveBug(i * ROW, 300, true);
          x.el.classList.remove("grab");
          status.textContent = `${i + 1} of ${hits.length} found · ${title}`;
        }
        if (me !== run) return;
        rows.forEach((x) => x.el.classList.toggle("dim", !hits.includes(x)));
        await moveBug(hits.length * ROW, 200);
        bug.classList.remove("on");
        status.textContent = `${hits.length} of ${rows.length} papers · ${title}`;
      },
    };
  }
  const citesOf = (n) => {
    const out = {};
    subtree(n).forEach((m) => Object.entries(m.cites).forEach(([k, s]) => { out[k] = [...new Set((out[k] || "") + s)].join(""); }));
    return out;
  };

  let hover = null, hoverAt = 0;
  return {
    draw(t, dt) {
      const { w, h, step, mouse } = api;
      const cx = w * 0.5, cy = h * 0.5, S = Math.min(w, h) * 0.37;
      const R = [0, S * 0.24, S * 0.48, S * 0.66, S * 0.8, S * 0.9];
      const focus = new Set(FOCUS[Math.min(step, FOCUS.length - 1)] || []);
      nodes.forEach((n) => { n.x = cx + Math.cos(n.a) * R[n.depth + 1]; n.y = cy + Math.sin(n.a) * R[n.depth + 1]; });

      // hover
      let best = null, bd = 14 * 14;
      for (const n of nodes) { const d = (n.x - mouse.x) ** 2 + (n.y - mouse.y) ** 2; if (d < bd) { bd = d; best = n; } }
      if (best !== hover) { hover = best; hoverAt = t; }
      const hoverPath = new Set();
      if (hover) { for (let n = hover; n; n = n.parent) hoverPath.add(n); subtree(hover).forEach((n) => hoverPath.add(n)); }
      nodes.forEach((n) => (n.glow = U.follow(n.glow, hover ? (hoverPath.has(n) ? 1 : 0.15) : focus.has(n) ? 1 : 0.15, dt, 0.25)));

      if (panel) {
        if (hover && t - hoverAt > 0.15) panel.show(citesOf(hover), hover.label);
        else if (!hover) { const m = mechs[Math.min(step, mechs.length - 1)]; panel.show(citesOf(m), `${m.code} ${m.label}`); }
      }

      // sector guides
      mechs.forEach((m, i) => {
        const on = m.glow > 0.5;
        ctx.strokeStyle = on ? "#2a2e35" : "#15171b";
        ctx.beginPath(); ctx.arc(cx, cy, R[5] + 14, m.from + 0.02, m.to - 0.02); ctx.stroke();
      });

      // links
      for (const n of nodes) {
        const p = n.parent;
        const px = p ? p.x : cx, py = p ? p.y : cy;
        const col = SIGN[n.sign] || "#3a3f48";
        ctx.strokeStyle = U.rgba(col.startsWith("#") && col.length === 7 ? col : "#3a3f48", 0.12 + n.glow * 0.6);
        ctx.lineWidth = 0.8 + n.glow * 0.8;
        const rm = (Math.hypot(px - cx, py - cy) + Math.hypot(n.x - cx, n.y - cy)) / 2;
        ctx.beginPath(); ctx.moveTo(px, py);
        ctx.bezierCurveTo(cx + Math.cos(p ? p.a : n.a) * rm, cy + Math.sin(p ? p.a : n.a) * rm, cx + Math.cos(n.a) * rm, cy + Math.sin(n.a) * rm, n.x, n.y);
        ctx.stroke();
      }
      ctx.lineWidth = 1;

      // centre
      ctx.fillStyle = "#000"; ctx.strokeStyle = C.ink;
      ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      U.text(ctx, "evacuation", cx, cy - 6, { color: C.ink, size: 10, align: "center", base: "middle" });
      U.text(ctx, "outcome", cx, cy + 7, { color: C.ink, size: 10, align: "center", base: "middle" });

      // nodes + labels
      for (const n of nodes) {
        const col = SIGN[n.sign] || "#3a3f48", g = n.glow;
        const r = n.depth === 0 ? 12 : 3 + g * 1.5;
        const st = mode === "framework" ? null : tested.has(n) ? "done" : progressing.has(n) ? "prog" : "todo";
        ctx.globalAlpha = 0.3 + g * 0.7;
        if (st === "todo") { ctx.setLineDash([2, 2]); ctx.strokeStyle = col; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); }
        else if (st === "prog") { ctx.strokeStyle = col; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(n.x, n.y, r, -Math.PI / 2, Math.PI / 2); ctx.fill(); }
        else { ctx.fillStyle = n.depth === 0 ? "#000" : col; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); if (n.depth === 0) ctx.stroke(); }
        if (n.depth === 0) { ctx.globalAlpha = 1; U.text(ctx, n.code, n.x, n.y + 0.5, { color: g > 0.5 ? C.ink : C.mute, size: 10, weight: 700, align: "center", base: "middle" }); }
        if (g > 0.5 && (n === hover || mode === "future")) { ctx.strokeStyle = U.rgba(col, 0.5); ctx.beginPath(); ctx.arc(n.x, n.y, r + 5 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 1;

        // labels: mechanisms always; others when lit
        if (n.depth === 0) {
          const ma = (n.from + n.to) / 2, txt = `${n.code} ${n.label}`;
          let lx = cx + Math.cos(ma) * (R[5] + 30), ly = cy + Math.sin(ma) * (R[5] + 30);
          ctx.font = U.font(11);
          const tw = ctx.measureText(txt).width, align = Math.cos(ma) > 0.25 ? "left" : Math.cos(ma) < -0.25 ? "right" : "center";
          const left = align === "left" ? lx : align === "right" ? lx - tw : lx - tw / 2;
          lx += Math.max(0, 4 - left) - Math.max(0, left + tw - (w - 4));
          if (g <= 0.5 || mode !== "framework") U.text(ctx, txt, lx, ly, { color: g > 0.5 ? C.ink : C.faint, size: 11, align, base: "middle" });
        } else if (g > 0.45 && (!n.kids.length || n === hover || hoverPath.has(n) && hover && hover.depth >= n.depth)) {
          const flip = Math.cos(n.a) < 0;
          ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(flip ? n.a + Math.PI : n.a);
          const txt = n.label;
          U.text(ctx, txt, flip ? -8 : 8, 0, { color: n === hover ? C.ink : U.mix("#555b66", "#e6e8ec", (g - 0.45) / 0.55), size: n.kids.length ? 10 : 9.5, align: flip ? "right" : "left", base: "middle" });
          ctx.restore();
        }
      }

      // active mechanism title
      const am = hover ? mechs[hover.mech] : FOCUS === null ? null : mechs[Math.min(step, mechs.length - 1)];
      if (am && mode === "framework") {
        U.text(ctx, am.code, 8, 18, { color: SIGN[am.sign], size: 11 });
        U.text(ctx, am.label, 34, 18, { color: C.ink, size: 15, sans: true, weight: 600 });
      }

      // legend
      const items = [["+", "raises evacuation"], ["−", "lowers evacuation"], ["±", "mixed evidence"], ["?", "unclear"]];
      items.forEach(([s, l], i) => {
        const x = 8 + i * 150, y = h - 12;
        ctx.fillStyle = SIGN[s === "−" ? "-" : s]; ctx.beginPath(); ctx.arc(x + 4, y - 3, 3.5, 0, Math.PI * 2); ctx.fill();
        U.text(ctx, l, x + 12, y, { color: C.faint, size: 10 });
      });
      if (mode !== "framework") U.text(ctx, "● tested   ◐ in progress   ○ to explore", w - 8, 18, { color: C.faint, size: 10, align: "right" });
      else U.text(ctx, "hover a node →", w - 8, 18, { color: C.faint, size: 10, align: "right" });
    },
  };
};
