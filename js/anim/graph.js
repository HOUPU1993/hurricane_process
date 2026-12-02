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
  // one colour per mechanism branch (M1–M6)
  const MCOL = [C.teal, C.amber, C.violet, C.red, C.blue, "#c9ccd2"];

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

  // path from the mechanism down to a node, plus everything under that node
  const route = (mi, label) => { const n = find(mi, label), up = []; for (let p = n; p; p = p.parent) up.push(p); return [...up, ...subtree(n)]; };
  const flat = mode === "progress";
  // ---------- focus per bullet ----------
  const FOCUS = {
    framework: mechs.map((m) => subtree(m)),
    hero: mechs.map((m) => subtree(m)),
    progress: [
      [...route(2, "Tenure length"), ...route(1, "Active mortgage")],
      route(3, "After: impacts at home"),
      route(4, "Peer evacuation influence"),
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
    box.innerHTML = `<div class="lit-head"><span>LITERATURE · ${F.refs.length}</span><span class="lit-status"></span></div><div class="lit-list"><div class="lit-scan"><svg viewBox="0 0 20 20" width="16" height="16"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><circle cx="10" cy="11" r="3.2" fill="currentColor"/><circle cx="10" cy="6.6" r="1.8" fill="currentColor"/><path d="M7 9.5 3 7M7 11 2.5 11M7 12.5 3 15.5M13 9.5 17 7M13 11 17.5 11M13 12.5 17 15.5"/></g></svg></div></div>`;
    stage.append(box);
    const list = box.querySelector(".lit-list"), scan = box.querySelector(".lit-scan"), status = box.querySelector(".lit-status");
    const rows = F.refs.map((r, i) => {
      const el = document.createElement("div");
      el.className = "lit-row";
      el.innerHTML = `<span class="lb">${r.label}</span>`;
      el.title = r.title;
      el.style.top = `${i * ROW}px`;
      list.append(el);
      return { r, el };
    });
    let timer = 0, key = null;
    return {
      show(target, title) {
        const k = target ? Object.keys(target).sort().join("|") + title : "";
        if (k === key) return;
        key = k;
        clearTimeout(timer);
        const hits = rows.filter((x) => target && x.r.key in target);
        status.textContent = `crawling “${title}”…`;
        scan.style.transition = "none"; scan.style.top = "0px"; scan.style.opacity = 1;
        requestAnimationFrame(() => {
          scan.style.transition = "top .5s linear";
          scan.style.top = `${Math.min(list.clientHeight - 20, rows.length * ROW)}px`;
        });
        timer = setTimeout(() => {
          scan.style.opacity = 0;
          const order = [...hits, ...rows.filter((x) => !hits.includes(x))];
          order.forEach((x, i) => {
            x.el.style.top = `${i * ROW}px`;
            x.el.classList.toggle("hit", hits.includes(x));
            x.el.classList.toggle("dim", !hits.includes(x));
          });
          status.textContent = `${hits.length} of ${rows.length} papers · ${title}`;
        }, 520);
      },
    };
  }
  const citesOf = (n) => {
    const out = {};
    subtree(n).forEach((m) => Object.entries(m.cites).forEach(([k, s]) => { out[k] = [...new Set((out[k] || "") + s)].join(""); }));
    return out;
  };

  // ---------- 3D layout: the tree lives on nested spheres ----------
  // azimuth comes from the sector layout; latitude spreads children above and below their parent
  // leaves of each mechanism are spread evenly in latitude; inner nodes sit at their children's mean
  const LAT = [0.35, -0.2, 0.25, -0.3, 0.45, -0.45];
  mechs.forEach((m) => {
    const lv = subtree(m).filter((n) => !n.kids.length && n !== m);
    const L = lv.length, span = Math.min(2.1, 0.32 * (L + 1));
    lv.forEach((n, i) => (n.lat = LAT[m.mech] * 0.4 + (L > 1 ? ((i + 0.5) / L - 0.5) * span : 0)));
    (function up(n) { if (!n.kids.length) return n.lat ?? LAT[m.mech]; const v = n.kids.map(up); n.lat = v.reduce((a2, b2) => a2 + b2, 0) / v.length; return n.lat; })(m);
    m.lat = LAT[m.mech] * 0.5 + m.lat * 0.5;
  });
  const SHELL = [0.3, 0.56, 0.74, 0.88, 0.97];
  const dir = (az, la) => [Math.cos(la) * Math.cos(az), Math.sin(la), Math.cos(la) * Math.sin(az)];
  nodes.forEach((n) => { n.u = dir(n.a, flat ? 0 : n.lat); n.rr = SHELL[Math.min(n.depth, SHELL.length - 1)]; });

  // ---------- nebula dust and gas in 3D ----------
  const RNG = U.rng(29);
  const gauss = () => (RNG() + RNG() + RNG() - 1.5) / 1.5;
  const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const dust = [], gas = [];
  mechs.forEach((m, mi) => {
    const pts = subtree(m);
    for (let i = 0; i < 420; i++) {
      const n = pts[Math.floor(RNG() * pts.length)];
      const u = norm([n.u[0] + gauss() * 0.28, n.u[1] + gauss() * 0.28, n.u[2] + gauss() * 0.28]);
      const r = U.clamp(n.rr + gauss() * 0.12, 0.12, 1.05);
      dust.push({ mi, p: u.map((x) => x * r), s: 0.6 + RNG() * 1.4, al: 0.15 + RNG() * 0.45, tw: RNG() * 6.28 });
    }
    for (let i = 0; i < 26 + pts.length; i++) {
      const n = pts[Math.floor(RNG() * pts.length)];
      const u = norm([n.u[0] + gauss() * 0.3, n.u[1] + gauss() * 0.3, n.u[2] + gauss() * 0.3]);
      const r = U.clamp(n.rr * (0.7 + RNG() * 0.4), 0.15, 1);
      gas.push({ mi, p: u.map((x) => x * r), size: 0.18 + RNG() * 0.3, al: 0.03 + RNG() * 0.05, tw: RNG() * 6.28 });
    }
  });
  // faint star shell that gives the ball its silhouette
  const halo = Array.from({ length: 700 }, () => {
    const u = norm([gauss(), gauss(), gauss()]), r = 1.02 + gauss() * 0.04;
    return { p: u.map((x) => x * r), s: 0.5 + RNG() * 0.9, al: 0.05 + RNG() * 0.18, tw: RNG() * 6.28 };
  });
  const sprite = MCOL.map((c) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, U.rgba(c, 1)); gr.addColorStop(0.4, U.rgba(c, 0.35)); gr.addColorStop(1, U.rgba(c, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return cv;
  });

  // ---------- rotation: auto-spin, pauses on hover, drag to turn ----------
  let yaw = 0.3, pitch = 0.32, drag = null, userYaw = 0, userPitch = 0;
  api.el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, uy: userYaw, up: userPitch }; api.el.setPointerCapture(e.pointerId); });
  api.el.addEventListener("pointermove", (e) => {
    if (!drag) return;
    userYaw = drag.uy + (e.clientX - drag.x) * 0.006;
    userPitch = U.clamp(drag.up + (e.clientY - drag.y) * 0.004, -1.2, 1.2);
  });
  api.el.addEventListener("pointerup", () => (drag = null));
  api.el.style.cursor = "grab";

  let hover = null, hoverAt = 0;
  return {
    draw(t, dt) {
      const { w, h, mouse } = api;
      // home page: cycle through the six mechanisms on its own
      const step = mode === "hero" ? Math.floor(t / 4) % mechs.length : api.step;
      const cx = w * 0.5, cy = h * 0.52, S = Math.min(w, h) * 0.38;
      // turn the active mechanism toward the viewer, with a slow sway; drag adds an offset
      // aim at the hovered mechanism, else at the mean direction of the nodes in focus
      const aimSet = hover && !drag ? subtree(mechs[hover.mech]) : FOCUS[Math.min(step, FOCUS.length - 1)] || mechs;
      const mv = aimSet.reduce((acc, n) => [acc[0] + n.u[0], acc[1] + n.u[1], acc[2] + n.u[2]], [0, 0, 0]);
      const aimAz = Math.atan2(mv[2], mv[0]), aimLat = Math.asin(U.clamp(mv[1] / (Math.hypot(...mv) || 1), -1, 1));
      let ty = -aimAz + userYaw + 0.3 * Math.sin(t * 0.22), tp = 0.28 - aimLat * 0.25 + userPitch;
      while (ty - yaw > Math.PI) ty -= Math.PI * 2;
      while (ty - yaw < -Math.PI) ty += Math.PI * 2;
      if (!(hover && !drag)) { yaw = U.follow(yaw, ty, dt, 0.9); pitch = U.follow(pitch, tp, dt, 0.9); }
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      // project a model point (unit sphere coords) → [x, y, depth 0 front..1 back, scale]; `extra` spins the nebula
      const P = (v, extra = 0) => {
        const ce = Math.cos(extra), se = Math.sin(extra);
        const vx = v[0] * ce - v[2] * se, vz = v[0] * se + v[2] * ce;
        if (flat) return [cx + vx * S, cy + vz * S, 0, 1]; // top-down flat view
        const x1 = vx * cyw - vz * syw, z1 = vx * syw + vz * cyw;
        const y2 = v[1] * cp - z1 * sp, z2 = v[1] * sp + z1 * cp;
        const f = 3.4 / (3.4 + z2);
        return [cx + x1 * S * f, cy - y2 * S * f, (z2 + 1.05) / 2.1, f];
      };
      const focus = new Set(FOCUS[Math.min(step, FOCUS.length - 1)] || []);
      nodes.forEach((n) => { const q = P(n.u.map((x) => x * n.rr)); n.x = q[0]; n.y = q[1]; n.dep = q[2]; n.f = q[3]; });
      const centre = P([0, 0, 0]);

      // hover (prefer nodes on the near side)
      let best = null, bd = 14 * 14;
      for (const n of nodes) { const d = (n.x - mouse.x) ** 2 + (n.y - mouse.y) ** 2 + n.dep * 60; if (d < bd) { bd = d; best = n; } }
      if (drag) best = hover;
      if (best !== hover) { hover = best; hoverAt = t; }
      const hoverPath = new Set();
      if (hover) { for (let n = hover; n; n = n.parent) hoverPath.add(n); subtree(hover).forEach((n) => hoverPath.add(n)); }
      nodes.forEach((n) => (n.glow = U.follow(n.glow, hover ? (hoverPath.has(n) ? 1 : 0.15) : focus.has(n) ? 1 : flat ? 0.1 : 0.15, dt, 0.25)));
      if (panel) {
        if (hover && t - hoverAt > 0.15) panel.show(citesOf(hover), hover.label);
        else if (!hover) { const m = mechs[Math.min(step, mechs.length - 1)]; panel.show(citesOf(m), `${m.code} ${m.label}`); }
      }
      const depthA = (d) => 0.25 + 0.75 * (1 - d);

      // wire sphere: equator and two meridians (flat view: one ring)
      if (flat) { ctx.strokeStyle = "rgba(139,145,156,0.12)"; ctx.beginPath(); ctx.arc(cx, cy, S, 0, Math.PI * 2); ctx.stroke(); }
      else { ctx.strokeStyle = "rgba(139,145,156,0.10)"; ctx.lineWidth = 1; }
      if (!flat) [[0, 1, 0], [1, 0, 0], [0, 0, 1]].forEach((ax, k) => {
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a);
          const v = k === 0 ? [c, 0, s2] : k === 1 ? [0, c, s2] : [c, s2, 0];
          const q = P(v.map((x) => x * 1.0));
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.stroke();
      });

      // nebula (additive)
      if (!flat) {
      const core = ctx.createRadialGradient(centre[0], centre[1], 0, centre[0], centre[1], S);
      core.addColorStop(0, "rgba(230,232,236,0.10)"); core.addColorStop(0.4, "rgba(155,123,255,0.03)"); core.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(centre[0], centre[1], S * 1.05, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = "lighter";
      for (const g of gas) {
        const q = P(g.p, t * 0.06), sz = g.size * S * q[3];
        ctx.globalAlpha = g.al * (0.5 + mechs[g.mi].glow * 1.2) * depthA(q[2]) * (0.8 + 0.2 * Math.sin(t * 0.7 + g.tw));
        ctx.drawImage(sprite[g.mi], q[0] - sz / 2, q[1] - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
      for (const d of dust) {
        const q = P(d.p, t * 0.06), a = d.al * (0.45 + mechs[d.mi].glow * 0.8) * depthA(q[2]) * (0.6 + 0.4 * Math.sin(t * 1.3 + d.tw));
        ctx.fillStyle = U.rgba(MCOL[d.mi], a);
        const s2 = d.s * q[3]; ctx.fillRect(q[0] - s2 / 2, q[1] - s2 / 2, s2, s2);
      }
      if (!flat) for (const d of halo) {
        const q = P(d.p, t * 0.03), a = d.al * depthA(q[2]) * (0.6 + 0.4 * Math.sin(t + d.tw));
        ctx.fillStyle = `rgba(230,232,236,${a.toFixed(3)})`;
        ctx.fillRect(q[0] - d.s / 2, q[1] - d.s / 2, d.s, d.s);
      }
      ctx.globalCompositeOperation = "source-over";
      }

      // links (curved through the mid shell)
      const sorted = [...nodes].sort((a, b) => b.dep - a.dep);
      for (const n of sorted) {
        const p = n.parent, col = MCOL[n.mech];
        const pp = p ? [p.x, p.y] : [centre[0], centre[1]];
        const pu = p ? p.u : n.u, prr = p ? p.rr : 0;
        const mid = norm([pu[0] + n.u[0], pu[1] + n.u[1], pu[2] + n.u[2]]), mr = (prr + n.rr) / 2;
        const qc = P(mid.map((x) => x * mr));
        ctx.strokeStyle = U.rgba(col, (0.1 + n.glow * 0.6) * depthA(n.dep));
        ctx.lineWidth = ([0, 2.2, 1.5, 1.1, 0.9][Math.min(n.depth, 4)] * (0.5 + n.glow * 0.7) + 0.3) * n.f;
        ctx.beginPath(); ctx.moveTo(pp[0], pp[1]); ctx.quadraticCurveTo(qc[0], qc[1], n.x, n.y); ctx.stroke();
      }
      ctx.lineWidth = 1;

      // nodes, far to near
      let centreDone = false;
      const labels = [];
      for (const n of sorted) {
        if (!centreDone && n.dep < 0.5) {
          centreDone = true;
          ctx.fillStyle = "#000"; ctx.strokeStyle = C.ink;
          ctx.beginPath(); ctx.arc(centre[0], centre[1], 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          U.text(ctx, "evacuation", centre[0], centre[1] - 6, { color: C.ink, size: 9.5, align: "center", base: "middle" });
          U.text(ctx, "outcome", centre[0], centre[1] + 7, { color: C.ink, size: 9.5, align: "center", base: "middle" });
        }
        const col = MCOL[n.mech], g = n.glow, da = depthA(n.dep);
        const r = (n.depth === 0 ? 12 : [0, 6, 4.5, 3.4, 2.8][Math.min(n.depth, 4)] + g * 1) * n.f;
        const st = mode !== "future" ? null : tested.has(n) ? "done" : progressing.has(n) ? "prog" : "todo";
        ctx.globalAlpha = (0.3 + g * 0.7) * da;
        if (n.depth === 0) { ctx.fillStyle = "#000"; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        else if (st === "todo") { ctx.setLineDash([2, 2]); ctx.strokeStyle = col; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); }
        else if (st === "prog") { ctx.strokeStyle = col; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(n.x, n.y, r, -Math.PI / 2, Math.PI / 2); ctx.fill(); }
        else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill(); }
        if (g > 0.5 && (n === hover || mode === "future")) { ctx.strokeStyle = U.rgba(col, 0.5); ctx.beginPath(); ctx.arc(n.x, n.y, r + 5 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 1;
        if (n.depth === 0) {
          U.text(ctx, n.code, n.x, n.y + 0.5, { color: U.mix("#555b66", g > 0.5 ? "#e6e8ec" : "#8b919c", da), size: 10 * n.f, weight: 700, align: "center", base: "middle" });
          const q = P(n.u.map((x) => x * 1.12));
          if (g <= 0.5 || (mode !== "framework" && mode !== "hero")) { ctx.globalAlpha = da; U.text(ctx, `${n.code} ${n.label}`, q[0], q[1], { color: C.faint, size: 10.5, align: q[0] < cx ? "right" : "left", base: "middle" }); ctx.globalAlpha = 1; }
        } else if (g > 0.45) {
          // typographic hierarchy by depth: level 1 large bold sans in branch colour, then smaller and lighter
          const k = (g - 0.45) / 0.55, lvl = Math.min(n.depth, 4), out = n.x < centre[0], left = n.kids.length ? !out : out; // inner labels face the centre, leaves face outward
          const style = [null,
            { size: 13.5, sans: true, weight: 700, color: U.mix("#555b66", MCOL[n.mech], k) },
            { size: 11.5, sans: true, weight: 600, color: U.mix("#555b66", "#e6e8ec", k) },
            { size: 10.5, sans: false, weight: 400, color: U.mix("#555b66", "#b4b8bf", k) },
            { size: 9.5, sans: false, weight: 400, color: U.mix("#3a3f48", "#8b919c", k) }][lvl];
          if (n === hover) style.color = C.ink;
          ctx.font = style.sans ? U.sans(style.size, style.weight) : U.font(style.size, style.weight);
          const tw = ctx.measureText(n.label).width, above = flat && n.kids.length, lx = above ? n.x : n.x + (left ? -9 : 9), ly = above ? n.y - 12 : n.y;
          const al = above ? "center" : left ? "right" : "left", bx = al === "center" ? lx - tw / 2 : al === "right" ? lx - tw : lx;
          labels.push({ n, style, lx, ly, al, bx, tw, hgt: style.size * 1.35, alpha: Math.max(0.4, da) });
        }
      }

      // labels: higher levels first, nudged vertically until they do not overlap earlier ones
      labels.sort((p, q) => p.n.depth - q.n.depth);
      const placed = [];
      for (const L of labels) {
        let dy = 0;
        for (let k = 0; k < 12; k++) {
          const y = L.ly + dy, hit = placed.some((r) => L.bx < r.x + r.w + 4 && L.bx + L.tw + 4 > r.x && y - L.hgt / 2 < r.y + r.h && y + L.hgt / 2 > r.y);
          if (!hit) break;
          dy = (k % 2 ? -1 : 1) * Math.ceil((k + 1) / 2) * (L.hgt * 0.9);
        }
        const y = L.ly + dy;
        placed.push({ x: L.bx, y: y - L.hgt / 2, w: L.tw, h: L.hgt });
        ctx.globalAlpha = L.alpha;
        if (dy) { ctx.strokeStyle = U.rgba(MCOL[L.n.mech], 0.35); ctx.beginPath(); ctx.moveTo(L.n.x, L.n.y); ctx.lineTo(L.al === "right" ? L.bx + L.tw : L.al === "left" ? L.bx : L.lx, y); ctx.stroke(); }
        if (L.n.kids.length) { ctx.fillStyle = "rgba(0,0,0,0.72)"; ctx.fillRect(L.bx - 3, y - L.style.size * 0.7, L.tw + 6, L.style.size * 1.4); }
        U.text(ctx, L.n.label, L.lx, y, { ...L.style, align: L.al, base: "middle" });
      }
      ctx.globalAlpha = 1;

      // active mechanism title + hints
      const am = hover ? mechs[hover.mech] : mechs[Math.min(step, mechs.length - 1)];
      if (am && (mode === "framework" || mode === "hero")) {
        U.text(ctx, am.code, 8, 18, { color: MCOL[am.mech], size: 11 });
        U.text(ctx, am.label, 34, 18, { color: C.ink, size: 15, sans: true, weight: 600 });
      }
      if (mode === "future") U.text(ctx, "● tested   ◐ in progress   ○ to explore", w - 8, 18, { color: C.faint, size: 10, align: "right" });
      else if (!flat) U.text(ctx, "drag to turn · hover a node", w - 8, 18, { color: C.faint, size: 10, align: "right" });
    },
  };
};
