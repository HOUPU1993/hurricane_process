// Router, step control, canvas sizing and the single animation loop.
(() => {
  const PARTS = ["home", "why", "how", "where", "what"];
  const pages = Object.fromEntries([...document.querySelectorAll(".page")].map((p) => [p.dataset.page, p]));
  const subsOf = (part) => (part === "home" ? [pages.home] : [...pages[part].querySelectorAll(".sub")]);
  const stepsOf = (sub) => Math.max(1, sub.querySelectorAll(".pts li").length);

  // Flat list of every sub, for global progress and next/prev.
  const flat = [];
  PARTS.forEach((part) => subsOf(part).forEach((sub, i) => flat.push({ part, i, sub })));

  const state = { part: null, sub: 0, step: 0, stepAt: 0, enterAt: 0 };
  const now = () => performance.now() / 1000;

  // ---------- crumbs inside each part ----------
  PARTS.slice(1).forEach((part) => {
    const subs = subsOf(part);
    subs.forEach((sub) => {
      const bar = document.createElement("div");
      bar.className = "crumbs";
      subs.forEach((s, j) => {
        const b = document.createElement("button");
        b.textContent = s.querySelector(".kicker").textContent.split("·")[0].trim();
        b.addEventListener("click", () => go(part, j));
        if (s === sub) b.classList.add("on");
        bar.append(b);
      });
      sub.querySelector(".text").prepend(bar);
    });
  });

  // ---------- bullets ----------
  document.querySelectorAll(".pts").forEach((ul) => {
    [...ul.children].forEach((li, k) => li.addEventListener("mouseenter", () => setStep(k)));
  });

  function renderStep() {
    const sub = subsOf(state.part)[state.sub];
    sub.querySelectorAll(".pts li").forEach((li, k) => {
      li.classList.toggle("on", k === state.step);
      li.classList.toggle("seen", k < state.step);
    });
    const idx = flat.findIndex((f) => f.part === state.part && f.i === state.sub);
    document.getElementById("progress").style.width = `${((idx + (state.step + 1) / stepsOf(sub)) / flat.length) * 100}%`;
    document.getElementById("pos").textContent = state.part === "home" ? "" : `${idx} / ${flat.length - 1}`;
  }
  function setStep(k) {
    if (k === state.step) return;
    state.step = k;
    state.stepAt = now();
    renderStep();
  }

  // ---------- pages ----------
  let current = null;
  function show(part, sub) {
    const subs = subsOf(part);
    sub = U.clamp(sub, 0, subs.length - 1);
    const page = pages[part];
    if (current !== page) {
      if (current) { current.classList.remove("show"); const old = current; setTimeout(() => old !== current && old.classList.remove("on"), 350); }
      page.classList.add("on");
      requestAnimationFrame(() => page.classList.add("show"));
      current = page;
    }
    if (part !== "home") subs.forEach((s, j) => s.classList.toggle("on", j === sub));
    Object.assign(state, { part, sub, step: 0, stepAt: now(), enterAt: now() });
    document.querySelectorAll(".nav a.tab").forEach((a) => a.classList.toggle("on", a.dataset.part === part));
    renderStep();
    resize();
    if (part === "home") typeTitle();
  }
  function go(part, sub = 0) {
    location.hash = part === "home" ? "#/home" : `#/${part}/${sub + 1}`;
  }
  function route() {
    const [, part = "home", n = "1"] = location.hash.split("/");
    show(PARTS.includes(part) ? part : "home", (parseInt(n) || 1) - 1);
  }
  function move(delta) {
    const sub = subsOf(state.part)[state.sub];
    const last = stepsOf(sub) - 1;
    if (delta > 0 && state.step < last && state.part !== "home") return setStep(state.step + 1);
    if (delta < 0 && state.step > 0) return setStep(state.step - 1);
    const idx = flat.findIndex((f) => f.part === state.part && f.i === state.sub);
    const next = flat[U.clamp(idx + delta, 0, flat.length - 1)];
    if (next !== flat[idx]) go(next.part, next.i);
  }

  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !document.getElementById("modal").hidden) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); move(1); }
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); move(-1); }
    if (e.key === "n" || e.key === "N") document.body.classList.toggle("notes");
    if (e.key === "h" || e.key === "H") go("home");
    if (/^[1-4]$/.test(e.key)) go(PARTS[+e.key]);
  });
  document.getElementById("notesBtn").addEventListener("click", () => document.body.classList.toggle("notes"));
  addEventListener("hashchange", route);

  // ---------- typewriter on the home title ----------
  let typing = 0;
  function typeTitle() {
    const el = document.getElementById("typed");
    const text = el.dataset.text;
    const run = ++typing;
    let i = 0;
    el.innerHTML = '<span></span><i class="caret"></i>';
    const span = el.firstChild;
    (function tick() {
      if (run !== typing) return;
      span.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, 34 + Math.random() * 40);
    })();
  }

  // ---------- canvases ----------
  const DPR = Math.min(2, devicePixelRatio || 1);
  const views = [...document.querySelectorAll("canvas[data-anim]")].map((el) => {
    const api = { el, w: 0, h: 0, mouse: { x: -1e3, y: -1e3, in: false }, data: el.dataset };
    const sub = el.closest(".sub") || pages.home;
    const part = el.closest(".page").dataset.page;
    api.count = stepsOf(sub);
    Object.defineProperty(api, "step", { get: () => state.step });
    Object.defineProperty(api, "stepT", { get: () => now() - state.stepAt });
    Object.defineProperty(api, "enterT", { get: () => now() - state.enterAt });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); Object.assign(api.mouse, { x: e.clientX - r.left, y: e.clientY - r.top, in: true }); });
    el.addEventListener("pointerleave", () => Object.assign(api.mouse, { x: -1e3, y: -1e3, in: false }));
    return { el, api, sub, part, ctx: el.getContext("2d"), frame: null };
  });
  const visible = (v) => v.part === state.part && (v.part === "home" || v.sub.classList.contains("on"));
  function resize() {
    for (const v of views) {
      if (!visible(v)) continue;
      const r = v.el.getBoundingClientRect();
      if (!r.width) continue;
      if (r.width === v.api.w && r.height === v.api.h) continue;
      v.api.w = r.width; v.api.h = r.height;
      v.el.width = Math.round(r.width * DPR); v.el.height = Math.round(r.height * DPR);
      v.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      v.resized = true;
    }
  }
  addEventListener("resize", resize);

  let last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    for (const v of views) {
      if (!visible(v) || !v.api.w) continue;
      if (!v.frame) { const make = ANIM[v.el.dataset.anim]; if (!make) continue; v.frame = make(v.ctx, v.api); }
      if (v.resized) { v.resized = false; v.frame.resize?.(); }
      v.ctx.clearRect(0, 0, v.api.w, v.api.h);
      v.frame.draw(t / 1000, dt);
    }
    requestAnimationFrame(loop);
  }

  // ---------- modal: external visualizations (iframe) and the abstract summary ----------
  const modal = document.getElementById("modal");
  const frame = modal.querySelector(".modal-frame"), peerBox = modal.querySelector(".modal-peer");
  let peer = null;
  const tabs = modal.querySelector(".modal-tabs");
  let pdfHref = "";
  function showTab(tab) {
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    const viz = tab === "viz";
    frame.hidden = viz; peerBox.hidden = !viz;
    if (viz) { peer = peer || PeerViz(peerBox.querySelector(".pv-canvas"), peerBox.querySelector(".pv-steps")); requestAnimationFrame(() => peer.start()); }
    else { peer?.stop(); frame.src = pdfHref; }
  }
  tabs.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  function openModal(a) {
    modal.querySelector(".modal-title").textContent = a.dataset.title || "";
    modal.querySelector(".modal-open").href = a.getAttribute("href");
    const isPeer = a.dataset.modal === "peer";
    tabs.hidden = !isPeer;
    modal.hidden = false;
    if (isPeer) { pdfHref = a.getAttribute("href"); showTab("pdf"); }
    else { peerBox.hidden = true; frame.hidden = false; frame.src = a.dataset.frame; }
  }
  function closeModal() { modal.hidden = true; frame.src = "about:blank"; peer?.stop(); }
  document.querySelectorAll("a.viz, a.thumb").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openModal(a); }));
  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); }, true);

  route();
  requestAnimationFrame(loop);
})();
