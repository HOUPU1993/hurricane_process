// 08 · Three application concepts, each on the device it would really be used on.
// 0: Public · phone · "What should I do?"
// 1: Professionals · laptop · "Which policy mix works for this forecast?"
// 2: Disaster managers · tablet · "Which community needs what?"
ANIM.tools = (ctx, api) => {
  const stage = api.el.parentElement;
  api.el.style.visibility = "hidden";
  const GEO = window.EVENTS;
  const ico = {
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
    car: '<path d="M5 16h14l-1.5-6h-11L5 16zM7 16v2M17 16v2M4 13h16"/>',
    home: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
  };
  const I = (k) => `<svg viewBox="0 0 24 24" class="ic">${ico[k]}</svg>`;

  // ---------- shared map helpers (lon/lat → svg) ----------
  function mapSvg(box, w, h, cls) {
    const [x0, y0, x1, y1] = box, k = Math.min(w / ((x1 - x0) * 0.86), h / (y1 - y0));
    const P = ([lon, lat]) => [((lon - x0) * 0.86 * k).toFixed(1), ((y1 - lat) * k).toFixed(1)];
    const path = (r) => "M" + r.map((q) => P(q).join(" ")).join("L") + "Z";
    const land = GEO ? GEO.states.flatMap((s) => s.r.map(path)).join("") : "";
    return { P, svg: `<svg class="${cls}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" class="sea"/><path d="${land}" class="land"/>` };
  }

  // ================= 0 · PUBLIC (phone) =================
  const phone = `
  <div class="dv phone2"><div class="app a1" style="--acc:#ff9f0a">
    <div class="sb"><b>9:41</b><span class="isl"></span><span class="sbr"><i></i><i></i><i></i><em style="background:#1c1c1e"></em></span></div>
    <div class="scr" data-s="0">
      <small class="where">1420 Gulf Dr · Fort Myers Beach</small>
      <div class="ans"><em>Your evacuation zone</em><b>Zone A</b><span>You leave first if an order is issued.</span></div>
      <div class="cardx kv"><span>Your shelter</span><b>Riverside High · pets allowed</b></div>
      <div class="cardx kv"><span>Your family plan</span><b>3 people · meet at the shelter</b></div>
      <button class="pri wide">Register for transport help</button>
    </div>
    <div class="scr" data-s="1">
      <small class="where">Mandatory evacuation · Lee County</small>
      <div class="ans red"><em>Leave by 6:00 PM</em><b class="cd">3:42:10</b><span>Zone A · surge up to 12 ft</span></div>
      <div class="nudge"><b>7 of 10 neighbors on your street have left</b><span>Shown because neighbors' decisions matter to you</span></div>
      <div class="cardx kv"><span>Go to</span><b>Riverside High · 38 min via SR-31</b></div>
      <div class="btn2"><button class="sec">I've left</button><button class="pri">I need help</button></div>
    </div>
    <div class="scr" data-s="2">
      <small class="where">Updated 8 min ago</small>
      <div class="ans amber"><em>Can I go home?</em><b>Not yet</b><span>Power and roads expected Saturday</span></div>
      <div class="cardx kv"><span>Your home</span><b>Roof: minor damage · no flooding inside</b></div>
      <div class="cardx kv"><span>Your street</span><b>Water receding · 0.3 m</b></div>
      <button class="pri wide">Apply for FEMA assistance</button>
    </div>
    <div class="tb"><button>${I("shield")}<span>Before</span></button><button>${I("car")}<span>During</span></button><button>${I("home")}<span>After</span></button></div>
  </div></div>`;

  // ================= 1 · PROFESSIONALS (laptop) =================
  const POL = [
    // name, effect (pp), CI half-width, cost index, note
    ["Mandatory order 72 h before landfall", 9.4, 2.1, 1, "stronger for Cat 3+"],
    ["Free buses from staging points", 6.2, 1.8, 3, "low car-ownership tracts"],
    ["Pet-friendly shelters", 4.1, 1.5, 2, "long-tenure, older households"],
    ["Neighbor-based alerts", 3.6, 1.9, 1, "peer evacuation, Phase II"],
    ["Contraflow on I-75", 2.2, 2.4, 3, "only when traffic binds"],
    ["Voluntary order only", 0.8, 1.6, 1, "weak; overlaps mandatory"],
  ];
  const BUDGET = 7;
  const forecast = GEO ? GEO.events.find((e) => e.name === "Milton") : null;
  const pm = mapSvg([-88, 24, -79, 31.5], 380, 300, "pmap");
  let cone = "";
  if (forecast) {
    const tr = forecast.track.filter((q) => q[0] > -95 && q[0] < -78 && q[1] > 20 && q[1] < 31.5);
    const pts = tr.map((q) => pm.P(q));
    const line = "M" + pts.map((p) => p.join(" ")).join("L");
    cone = `<path d="${line}" class="cone"/><path d="${line}" class="fpath"/>` + pts.filter((_, i) => i % 2 === 0).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" class="fdot"/>`).join("");
  }
  const bars17 = (GEO ? GEO.events : []).map((e, i) => `<div class="er"><span>${e.year} ${e.name}</span><div><i style="width:${30 + 45 * Math.abs(Math.sin(i * 1.7))}%"></i></div></div>`).join("");
  const laptop = `
  <div class="dv laptop"><div class="lid"><div class="desk">
    <div class="side">
      <div class="brand">Evac<b>Policy</b> Lab</div>
      <a data-v="0">Evacuation rates</a><a data-v="1">Policy effects</a><a data-v="2">Scenario planner</a>
      <div class="sfoot">17 hurricanes · 5 states</div>
    </div>
    <div class="main">
      <div class="view" data-v="0">
        <div class="vh"><b>Evacuation rates</b><span>share of proxy block-group residents who left · all phases</span></div>
        <div class="erlist">${bars17}</div>
      </div>
      <div class="view" data-v="1">
        <div class="vh"><b>Policy effects</b><span>change in evacuation rate, percentage points · 95% CI · pooled across storms</span></div>
        <div class="forest">${POL.map(([n, e, ci, , note]) => `<div class="fr"><span>${n}<em>${note}</em></span><div class="fx"><i class="z"></i><i class="ci" style="left:${((e - ci + 2) / 14) * 100}%;width:${((2 * ci) / 14) * 100}%"></i><i class="pt" style="left:${((e + 2) / 14) * 100}%"></i></div><b>+${e.toFixed(1)}</b></div>`).join("")}
          <div class="fax"><span>−2</span><span>0</span><span>+12 pp</span></div></div>
      </div>
      <div class="view" data-v="2">
        <div class="vh"><b>Scenario planner</b><span>NHC advisory 14 · Cat 3 at landfall · Tampa Bay · in 60 h</span></div>
        <div class="plan">
          <div class="pl">${pm.svg}${cone}</svg>
            <div class="fcst"><span><em>Forecast</em><b>Cat 3</b></span><span><em>Landfall</em><b>60 h</b></span><span><em>Zones hit</em><b>A–C</b></span><span><em>People</em><b>1.9 M</b></span></div></div>
          <div class="pr">
            <div class="ph">Recommended policy mix<span class="bud">budget <b class="bu">0</b> / ${BUDGET}</span></div>
            ${POL.map(([n, e, , c], i) => `<label class="tg" data-p="${i}"><i></i><span>${n}</span><em>+${e.toFixed(1)}</em></label>`).join("")}
            <div class="res"><div><em>Order only</em><b>41%</b></div><div class="arrow">→</div><div><em>This mix</em><b class="mix">41%</b><small class="ciw">± 4</small></div></div>
            <div class="note2">Competing: contraflow adds little once buses run · Reinforcing: pets + neighbor alerts</div>
          </div>
        </div>
      </div>
    </div>
  </div></div><div class="base"></div></div>`;

  // ================= 2 · DISASTER MANAGERS (tablet) =================
  const R = U.rng(13);
  const REASON = [
    ["No vehicle", "#0a84ff", "Bus pickup at 3 staging points", "Door-to-door calls · Spanish & English", "Bus · 2 runs"],
    ["False-alarm fatigue", "#64d2ff", "\"This storm is different\" · show past surge at this address", "Pastor & HOA leaders · text + church", "—"],
    ["Pets", "#bf5af2", "Pet-friendly shelter at Riverside High", "Vet clinics · Facebook groups", "Pet crates · 40"],
    ["Long tenure", "#ff9f0a", "Name the risk to the house, not the person", "Neighbors who left last time · radio", "—"],
  ];
  let cells = "";
  const tracts = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) {
    if (x > 8 - y * 0.4 + R() * 1.5) continue;
    const risk = R(), r = Math.floor(R() * 4);
    tracts.push({ x, y, risk, r });
    cells += `<rect x="${14 + x * 34}" y="${14 + y * 30}" width="32" height="28" rx="5" data-i="${tracts.length - 1}" fill="rgba(255,69,58,${(0.12 + risk * 0.75).toFixed(2)})"/>`;
  }
  const busT = tracts.map((t, i) => [t, i]).filter(([t]) => t.r === 0 && t.risk > 0.45);
  const busPaths = busT.map(([t]) => `<path d="M${30 + t.x * 34} ${28 + t.y * 30} L 360 40" class="bus"/>`).join("");
  const tablet = `
  <div class="dv tablet"><div class="tscr">
    <div class="ttop"><b>Lee County EOC</b><span>Hurricane Milton · landfall in 48 h</span><div class="tseg"><b data-t="0">Who stays</b><b data-t="1">Buses & resources</b><b data-t="2">Handbooks</b></div></div>
    <div class="tbody">
      <div class="tmap2"><svg viewBox="0 0 400 270"><rect width="400" height="270" rx="12" class="tsea"/>${cells}<g class="busg">${busPaths}<circle cx="360" cy="40" r="9" class="hub"/><text x="330" y="66" class="hubt">shelter</text></g></svg>
        <div class="tleg"><span><i class="lo"></i>likely to leave</span><span><i class="hi"></i>likely to stay</span></div></div>
      <div class="tpanel">
        <div class="tp" data-t="0">
          <small class="tid">Tract 0503 · 1,240 households</small>
          <div class="big"><b class="pst">62%</b><span>likely to stay</span></div>
          <div class="why"><em>Main reasons</em>${REASON.map(([n, c]) => `<div class="wr"><i style="background:${c}"></i><span>${n}</span><b></b></div>`).join("")}</div>
          <div class="comm"><em>Risk communication</em><b class="cm1"></b><span class="cm2"></span></div>
        </div>
        <div class="tp" data-t="1">
          <small class="tid">Resources · 48 h before landfall</small>
          <div class="res2"><span>Buses</span><div><i style="width:60%"></i></div><b>18 / 30</b></div>
          <div class="res2"><span>Shelter beds</span><div><i style="width:72%"></i></div><b>3,600 / 5,000</b></div>
          <div class="res2"><span>Pet spaces</span><div><i style="width:90%"></i></div><b>180 / 200</b></div>
          <div class="res2"><span>Volunteers</span><div><i style="width:45%"></i></div><b>90 / 200</b></div>
          <div class="busn"><b>${busT.length} tracts need buses</b><span>no vehicle and likely to stay · routes drawn on map</span></div>
        </div>
        <div class="tp" data-t="2">
          <small class="tid">Community handbook · Tract 0503</small>
          <div class="hb"><div class="hbh"><b>Before Milton: what to do</b><span>English · Español</span></div>
            <ol><li>You are in <b>Zone A</b>. Leave by <b>Tuesday 6 PM</b>.</li><li>No car? Bus at <b>St. Mark's church</b>, 9 AM & 2 PM.</li><li>Pets welcome at <b>Riverside High</b>.</li><li>In 2022, water reached <b>6 ft</b> on this street.</li></ol></div>
          <button class="pri wide">Generate for 37 tracts</button>
        </div>
      </div>
    </div>
  </div></div>`;

  const box = document.createElement("div");
  box.className = "devs";
  box.innerHTML = [phone, laptop, tablet].map((d, i) => `<div class="dslot" data-i="${i}">${d}</div>`).join("");
  stage.append(box);
  const slots = [...box.querySelectorAll(".dslot")];

  // ---------- interaction ----------
  let last = -1, t0 = 0, hold = 0, now = 0, view = 0, ttab = 0;
  const ph = slots[0].querySelector(".app");
  const setPhone = (k) => { ph.querySelectorAll(".scr").forEach((s, j) => s.classList.toggle("on", j === k)); ph.querySelectorAll(".tb button").forEach((b, j) => b.classList.toggle("on", j === k)); };
  ph.querySelectorAll(".tb button").forEach((b, k) => b.addEventListener("click", () => { hold = now + 10; pTab = k; setPhone(k); }));
  let pTab = 0;
  slots[1].querySelectorAll(".side a").forEach((a, k) => a.addEventListener("click", () => { hold = now + 12; view = k; vAt = now; }));
  let vAt = 0;
  const toggles = [...slots[1].querySelectorAll(".tg")];
  const on = new Set();
  toggles.forEach((tg, k) => tg.addEventListener("click", () => { hold = now + 12; on.has(k) ? on.delete(k) : on.add(k); manual = true; }));
  let manual = false;
  slots[2].querySelectorAll(".tseg b").forEach((b, k) => b.addEventListener("click", () => { hold = now + 12; ttab = k; }));
  let sel = 0;
  slots[2].querySelectorAll(".tmap2 rect").forEach((r) => r.addEventListener("click", () => { hold = now + 12; sel = +r.dataset.i; }));

  function fit() {
    const W = stage.clientWidth, H = stage.clientHeight;
    slots.forEach((s) => {
      const d = s.firstElementChild, w = d.offsetWidth, h = d.offsetHeight;
      s.style.transform = `translate(-50%,-50%) scale(${Math.min(1.05, (W * 0.98) / w, (H * 0.94) / h)})`;
    });
  }
  addEventListener("resize", fit);

  return {
    resize: fit,
    draw(t) {
      now = t;
      const step = api.step;
      if (step !== last) { last = step; t0 = t; slots.forEach((s, i) => s.classList.toggle("on", i === step)); fit(); view = 0; vAt = t; ttab = 0; pTab = 0; setPhone(0); manual = false; on.clear(); }
      const auto = t > hold, st = t - t0;

      if (step === 0) {
        if (auto) { const k = Math.floor(st / 5) % 3; if (k !== pTab) { pTab = k; setPhone(k); } }
        const sec = Math.max(0, 13330 - Math.floor(t));
        ph.querySelector(".cd").textContent = `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      }

      if (step === 1) {
        const L = slots[1];
        if (auto && t - vAt > (view === 2 ? 11 : 4.5)) { view = (view + 1) % 3; vAt = t; if (view === 2) { on.clear(); manual = false; } }
        L.querySelectorAll(".side a").forEach((a, k) => a.classList.toggle("on", k === view));
        L.querySelectorAll(".view").forEach((v, k) => v.classList.toggle("on", k === view));
        if (view === 2) {
          // greedy pick by effect per cost under the budget, one policy every 0.9 s
          if (!manual) {
            const order = POL.map((p, i) => [p[1] / p[3], i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
            let spent = 0, n = Math.floor((t - vAt - 1) / 0.9);
            on.clear();
            for (const i of order) { if (n <= 0) break; if (spent + POL[i][3] <= BUDGET && POL[i][1] > 1.5) { on.add(i); spent += POL[i][3]; n--; } }
          }
          let spent = 0, gain = 0, ci = 0;
          on.forEach((i) => { spent += POL[i][3]; gain += POL[i][1]; ci += POL[i][2] ** 2; });
          if (on.has(1) && on.has(4)) gain -= 1.6; // competing
          if (on.has(2) && on.has(3)) gain += 1.2; // reinforcing
          toggles.forEach((tg, i) => tg.classList.toggle("on", on.has(i)));
          L.querySelector(".bu").textContent = spent;
          L.querySelector(".bud").classList.toggle("over", spent > BUDGET);
          L.querySelector(".mix").textContent = `${Math.round(41 + gain)}%`;
          L.querySelector(".ciw").textContent = `± ${Math.round(Math.sqrt(ci + 4))}`;
        }
      }

      if (step === 2) {
        const T = slots[2];
        if (auto) { ttab = Math.floor(st / 6) % 3; sel = [5, 12, 3, 20][Math.floor(st / 3) % 4] % tracts.length; }
        T.querySelectorAll(".tseg b").forEach((b, k) => b.classList.toggle("on", k === ttab));
        T.querySelectorAll(".tp").forEach((p, k) => p.classList.toggle("on", k === ttab));
        T.querySelector(".busg").classList.toggle("on", ttab === 1);
        T.querySelectorAll(".tmap2 rect").forEach((r) => r.classList.toggle("sel", +r.dataset.i === sel));
        const tr = tracts[sel] || tracts[0];
        T.querySelectorAll(".tid")[0].textContent = `Tract 0${500 + sel} · ${(600 + Math.round(tr.risk * 1400)).toLocaleString()} households`;
        T.querySelector(".pst").textContent = `${Math.round(20 + tr.risk * 60)}%`;
        const w = REASON.map((_, k) => (k === tr.r ? 0.55 : 0.1 + 0.25 * Math.abs(Math.sin(sel * 1.3 + k))));
        const sum = w.reduce((a, b) => a + b, 0);
        T.querySelectorAll(".wr b").forEach((b, k) => (b.style.width = `${(w[k] / sum) * 100}%`));
        T.querySelector(".cm1").textContent = REASON[tr.r][2];
        T.querySelector(".cm2").textContent = `${REASON[tr.r][3]} · ${REASON[tr.r][4]}`;
      }
    },
  };
};
