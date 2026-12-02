// Page behaviour: theme, notes, section navigation, and figure step tours.
(() => {
  const body = document.body;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const store = {
    get: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
    set: (key, value) => { try { localStorage.setItem(key, value); } catch {} },
  };

  // Theme (T) and speaker notes (N)
  const setTheme = (t) => { body.dataset.theme = t; store.set("hp-theme", t); };
  const toggleTheme = () => setTheme(body.dataset.theme === "light" ? "dark" : "light");
  const toggleNotes = () => { body.toggleAttribute("data-notes"); };
  if (store.get("hp-theme")) body.dataset.theme = store.get("hp-theme");
  document.querySelector("[data-act=theme]")?.addEventListener("click", toggleTheme);
  document.querySelector("[data-act=notes]")?.addEventListener("click", toggleNotes);

  // Section index: highlight the section in view
  const sections = [...document.querySelectorAll("main > section[id]")];
  const links = new Map([...document.querySelectorAll(".toc a")].map((a) => [a.getAttribute("href").slice(1), a]));
  let current = sections[0]?.id;
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) current = e.target.id;
    links.forEach((a, id) => a.toggleAttribute("aria-current", id === current));
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));
  const go = (delta) => {
    const i = Math.max(0, sections.findIndex((s) => s.id === current));
    const next = sections[Math.min(sections.length - 1, Math.max(0, i + delta))];
    next?.scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
  };

  // Figures: each [data-step] group lights up in turn; hover or keys take over.
  document.querySelectorAll(".iso-stage").forEach((stage) => {
    const readouts = JSON.parse(stage.dataset.readouts || "[]");
    const labels = JSON.parse(stage.dataset.labels || "[]");
    const count = readouts.length;
    const readout = stage.closest(".iso-plate")?.querySelector("[data-readout]");
    let active = 0, touring = !still.matches, visible = false, timer = 0, idle = 0;

    // Step pills under the plate, handy when presenting
    const pills = document.createElement("div");
    pills.className = "step-pills";
    labels.forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => steer(i));
      pills.append(b);
    });
    stage.closest(".iso-figure")?.append(pills);

    function show(i) {
      active = (i + count) % count;
      stage.dataset.active = String(active);
      stage.querySelectorAll("[data-step],[data-only]").forEach((g) => {
        const n = g.dataset.step ?? g.dataset.only;
        const on = String(n).split(" ").includes(String(active));
        g.toggleAttribute("data-on", on);
      });
      if (readout) readout.textContent = readouts[active] ?? "";
      [...pills.children].forEach((b, j) => b.setAttribute("aria-pressed", String(j === active)));
    }
    function loop() {
      clearTimeout(timer);
      if (!touring || !visible) return;
      timer = setTimeout(() => { show(active + 1); loop(); }, 2800);
    }
    function steer(i) {
      touring = false;
      show(i);
      clearTimeout(idle);
      idle = setTimeout(() => { touring = !still.matches; loop(); }, 6000);
    }
    stage.addEventListener("pointerover", (e) => {
      const g = e.target.closest("[data-step]");
      if (g && stage.contains(g)) steer(Number(String(g.dataset.step).split(" ")[0]));
    });
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); steer(active + 1); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); steer(active - 1); }
    });
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      visible ? loop() : clearTimeout(timer);
    }, { rootMargin: "80px 0px" }).observe(stage);
    show(0);
  });

  // Keyboard: J/K or PageDown/PageUp move between sections; T theme; N notes
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input,textarea,.iso-stage")) return;
    const key = e.key.toLowerCase();
    if (key === "j" || e.key === "PageDown") { e.preventDefault(); go(1); }
    if (key === "k" || e.key === "PageUp") { e.preventDefault(); go(-1); }
    if (key === "t") toggleTheme();
    if (key === "n") toggleNotes();
  });
})();
