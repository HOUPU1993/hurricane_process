// 08 · Three application concepts, each on the device it would really be used on, each covering the full
// feature list for its audience. Views auto-play; tabs, toggles, sliders and map cells can be clicked.
ANIM.tools = (ctx, api) => {
  const stage = api.el.parentElement;
  api.el.style.visibility = "hidden";
  const GEO = window.EVENTS, FW = window.FRAMEWORK;
  const EVS = GEO ? GEO.events : [];
  const ico = {
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
    car: '<path d="M5 16h14l-1.5-6h-11L5 16zM7 16v2M17 16v2M4 13h16"/>',
    home: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
  };
  const I = (k) => `<svg viewBox="0 0 24 24" class="ic">${ico[k]}</svg>`;
  const rnd = U.rng(21);

  function mapSvg(box, w, h, cls) {
    const [x0, , x1, y1] = box, k = Math.min(w / ((x1 - x0) * 0.86), h / (y1 - box[1]));
    const P = ([lon, lat]) => [((lon - x0) * 0.86 * k).toFixed(1), ((y1 - lat) * k).toFixed(1)];
    const path = (r) => "M" + r.map((q) => P(q).join(" ")).join("L") + "Z";
    const land = GEO ? GEO.states.flatMap((s) => s.r.map(path)).join("") : "";
    return { P, svg: `<svg class="${cls}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" class="sea"/><path d="${land}" class="land"/>` };
  }

  // =====================================================================
  // 0 · PUBLIC (phone): status · personalized actions · one-tap help · return
  // =====================================================================
  const phone = `
  <div class="dv phone2"><div class="app a1" style="--acc:#ff9f0a">
    <div class="sb"><b>9:41</b><span class="isl"></span><span class="sbr"><i></i><i></i><i></i><em style="background:#1c1c1e"></em></span></div>
    <div class="scr" data-s="0">
      <small class="where">1420 Gulf Dr · Fort Myers Beach</small>
      <div class="ans"><em>Your evacuation zone</em><b>Zone A</b><span>Hurricane watch · no order yet · you leave first if ordered</span></div>
      <div class="cardx kv"><span>Your shelter</span><b>Riverside High · pets allowed · 4.2 mi</b></div>
      <div class="cardx kv"><span>Your family plan</span><b>3 people · meet at the shelter · Abuela needs a ride</b></div>
      <div class="nudge"><b>Last time the "big one" missed you</b><span>This storm's surge forecast for your street is 3× Hurricane Irma's</span></div>
      <button class="pri wide">Register Abuela for bus pickup</button>
    </div>
    <div class="scr" data-s="1">
      <small class="where">Mandatory evacuation · County Emergency Management</small>
      <div class="ans red"><em>Leave by 6:00 PM</em><b class="cd">3:42:10</b><span>Zone A · surge up to 12 ft</span></div>
      <div class="nudge"><b>7 of 10 neighbors on your street have left</b><span>shown because neighbors' choices matter to you</span></div>
      <div class="cardx kv"><span>Riverside High · pets allowed</span><b>42% full · 38 min via SR-31 · I-75 heavy</b></div>
      <div class="cardx kv"><span>Ride options</span><b>Bus at St. Mark's 2 PM · carpool with Carlos 4:30 PM</b></div>
      <div class="btn2"><button class="sec">I've left</button><button class="pri help">I need help</button></div>
      <div class="modal2"><div class="grab"></div><b>What do you need?</b>
        <div class="opt">${I("car")}<span>Transportation · bus pickup</span></div><div class="opt">${I("shield")}<span>Medical assistance</span></div>
        <div class="opt">${I("home")}<span>Help with pets</span></div><div class="opt">${I("shield")}<span>Call my emergency contacts</span></div></div>
    </div>
    <div class="scr" data-s="2">
      <small class="where">Updated 8 min ago</small>
      <div class="ans amber"><em>Can I go home?</em><b>Not yet</b><span>Power and roads expected Saturday</span></div>
      <div class="cardx kv"><span>Your home · satellite check</span><b>Roof: minor damage · no water inside</b></div>
      <div class="cardx kv"><span>Your street</span><b>Flood 0.3 m · receding · power out</b></div>
      <div class="fema"><b>FEMA Individual Assistance</b><div class="stp"><i class="d"></i><i class="d"></i><i></i><i></i></div><em>Step 2 of 4 · upload photos</em></div>
    </div>
    <div class="tb"><button>${I("shield")}<span>Before</span></button><button>${I("car")}<span>During</span></button><button>${I("home")}<span>After</span></button></div>
  </div></div>`;

  // =====================================================================
  // 1 · PROFESSIONALS (laptop): rates · policy effects · mechanisms · scenario → mix → effect · brief
  // =====================================================================
  const POL = [
    // name, effect pp, CI half, cost, condition, storms where effective
    ["Mandatory order ≥ 72 h before landfall", 9.4, 2.1, 1, "stronger for Cat 3+", 12],
    ["Free buses from staging points", 6.2, 1.8, 3, "tracts with low car ownership", 9],
    ["Pet-friendly shelters", 4.1, 1.5, 2, "long-tenure, older households", 7],
    ["Neighbor-based alerts", 3.6, 1.9, 1, "peer evacuation in Phase II", 8],
    ["Contraflow on interstates", 2.2, 2.4, 3, "only when traffic binds", 4],
    ["Voluntary order only", 0.8, 1.6, 1, "weak · overlaps mandatory", 2],
  ];
  const BUDGET = 7;
  const STATES = ["All", "FL", "LA", "TX", "NC", "AL"];
  const rate = EVS.map((e, i) => [0.18 + 0.12 * Math.abs(Math.sin(i * 1.3)), 0.1 + 0.08 * Math.abs(Math.sin(i * 2.1)), 0.05 + 0.06 * Math.abs(Math.sin(i * 0.7))]);
  const rateRows = EVS.map((e, i) => `<div class="er2" data-st="${e.state}"><span>${e.year} ${e.name}<em>${e.state}</em></span><div>${rate[i].map((v, k) => `<i class="p${k}" style="width:${v * 100}%"></i>`).join("")}</div><b>${Math.round(rate[i].reduce((a, b) => a + b) * 100)}%</b></div>`).join("");
  const mechRows = (FW ? FW.mechs : []).map((m, j) => {
    const n = new Set();
    (function walk(x) { Object.keys(x.cites || {}).forEach((k) => n.add(k)); (x.children || []).forEach(walk); })(m);
    const dir = { "+": "↑ raises", "-": "↓ lowers", "±": "↕ mixed", "?": "? unclear" }[m.sign] || "?";
    const strip = EVS.map((_, i) => { const v = Math.sin(j * 2.3 + i * 0.9); return `<i style="opacity:${(0.25 + 0.75 * Math.abs(v)).toFixed(2)};background:${m.sign === "±" ? (v > 0 ? "#16a34a" : "#dc2626") : m.sign === "-" ? "#dc2626" : m.sign === "+" ? "#16a34a" : "#9ca3af"}"></i>`; }).join("");
    return `<div class="mr"><span><b>${m.code}</b> ${m.short}</span><em class="dir">${dir}</em><div class="strip">${strip}</div><small>${n.size} papers</small></div>`;
  }).join("");
  const forecast = EVS.find((e) => e.name === "Milton");
  const pm = mapSvg([-88, 24, -79, 31.5], 330, 230, "pmap");
  let cone = "";
  if (forecast) {
    const pts = forecast.track.filter((q) => q[0] > -95 && q[0] < -78 && q[1] > 20 && q[1] < 31.5).map((q) => pm.P(q));
    const line = "M" + pts.map((p) => p.join(" ")).join("L");
    cone = `<path d="${line}" class="cone"/><path d="${line}" class="fpath"/>` + pts.filter((_, i) => i % 2 === 0).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" class="fdot"/>`).join("");
    // exposed block groups of the analogue storm, as dots
    cone += forecast.cbg.filter((c, i) => i % 6 === 0 && c.r.length).map((c) => { const r = c.r[0], p = pm.P(r.reduce((a, q) => [a[0] + q[0] / r.length, a[1] + q[1] / r.length], [0, 0])); return `<circle cx="${p[0]}" cy="${p[1]}" r="1.4" class="cbgd"/>`; }).join("");
  }
  const STAY = [["No vehicle", 31], ["Long tenure", 24], ["False-alarm fatigue", 19], ["Pets", 14], ["Other", 12]];
  const laptop = `
  <div class="dv laptop"><div class="lid"><div class="desk">
    <div class="side">
      <div class="brand">Evac<b>Policy</b> Lab</div>
      <a>Evacuation rates</a><a>Policy effects</a><a>Mechanisms</a><a>Scenario planner</a><a>Policy brief</a>
      <div class="sfoot">17 hurricanes · 5 states · 13,338 block groups</div>
    </div>
    <div class="main">
      <div class="view">
        <div class="vh"><b>Evacuation rates</b><span>share of residents in proxy block groups who left · by phase</span></div>
        <div class="flt"><span>State</span>${STATES.map((s) => `<b data-s="${s}">${s}</b>`).join("")}<span class="lgp"><i class="p0"></i>Phase I<i class="p1"></i>II<i class="p2"></i>III</span></div>
        <div class="erl2">${rateRows}</div>
      </div>
      <div class="view">
        <div class="vh"><b>Policy effects</b><span>change in evacuation rate (pp) · 95% CI · pooled across storms</span></div>
        <div class="forest">${POL.map(([n, e, ci, , note, k]) => `<div class="fr"><span>${n}<em>${note} · effective in ${k} of 17 storms</em></span><div class="fx"><i class="z"></i><i class="ci" style="left:${((e - ci + 2) / 14) * 100}%;width:${((2 * ci) / 14) * 100}%"></i><i class="pt" style="left:${((e + 2) / 14) * 100}%"></i></div><b>+${e.toFixed(1)}</b></div>`).join("")}
          <div class="fax"><span>−2</span><span>0</span><span>+12 pp</span></div></div>
      </div>
      <div class="view">
        <div class="vh"><b>Mechanisms</b><span>direction · consistency across the 17 storms · evidence in the literature</span></div>
        <div class="mech"><div class="mh"><span>Mechanism</span><span>Effect</span><span>Across storms (2019 → 2024)</span><span>Evidence</span></div>${mechRows}</div>
      </div>
      <div class="view">
        <div class="vh"><b>Scenario planner</b><span>imported NHC advisory 14 · 2 h ago</span></div>
        <div class="plan">
          <div class="pl">${pm.svg}${cone}</svg>
            <div class="fcst"><span><em>Forecast</em><b>Cat 3</b></span><span><em>Landfall</em><b>60 h</b></span><span><em>Zones</em><b>A–C</b></span><span><em>Block groups</em><b>2,000</b></span></div>
            <div class="anal"><em>Most similar past storms</em><b>Ian 2022</b><b>Helene 2024</b><b>Idalia 2023</b></div></div>
          <div class="pr">
            <div class="ph">Policy mix<span class="bud">budget <b class="bu">0</b> / ${BUDGET}</span></div>
            ${POL.map(([n, e]) => `<label class="tg"><i></i><span>${n}</span><em>+${e.toFixed(1)}</em></label>`).join("")}
            <div class="ix"><span class="cmp2">competing · contraflow adds little once buses run</span><span class="rei">reinforcing · pets + neighbor alerts</span></div>
            <div class="res"><div><em>Order only</em><b>41%</b></div><div class="arrow">→</div><div><em>This mix</em><b class="mix">41%</b><small class="ciw">± 4</small></div></div>
            <div class="stay"><em>Still likely to stay</em>${STAY.map(([n, v]) => `<div><span>${n}</span><i style="width:${v * 2.4}px"></i></div>`).join("")}</div>
          </div>
        </div>
      </div>
      <div class="view">
        <div class="vh"><b>Policy brief</b><span>one page for the governor's office</span></div>
        <div class="brief"><div class="doc">
          <b>Hurricane Milton · recommended evacuation policy</b><small>Advisory 14 · prepared 2026-10-07 09:00</small>
          <p><em>Forecast</em> Cat 3 landfall at Tampa Bay in 60 h; zones A–C in 9 counties; ~1.9 M residents.</p>
          <p><em>Recommended mix</em> Mandatory order ≥ 72 h · free buses at 40 staging points · pet-friendly shelters · neighbor-based alerts.</p>
          <p><em>Expected outcome</em> evacuation 41% → 66% (± 4) vs order only.</p>
          <p><em>Remaining risk</em> no-vehicle and long-tenure households in zone A barrier islands.</p>
        </div><div class="bbtn"><button class="pri">Export PDF</button><button class="sec">Download data & code</button></div></div>
      </div>
    </div>
  </div></div><div class="base"></div></div>`;

  // =====================================================================
  // 2 · DISASTER MANAGERS (tablet): who stays + communication · buses · resources · handbooks · live
  // =====================================================================
  const REASON = [
    ["No vehicle", "#0a84ff", "Buses come to you: St. Mark's church, 9 AM & 2 PM", "Door-to-door calls", "Text + call", "Phase I"],
    ["False-alarm fatigue", "#64d2ff", "\"This storm is different\": past surge at this address", "Pastor & HOA leaders", "Church + text", "Phase I"],
    ["Pets", "#bf5af2", "Pets welcome at Riverside High", "Vet clinics", "Facebook groups", "Phase I"],
    ["Long tenure", "#ff9f0a", "Protect the people; the house is insured", "Neighbors who left last time", "Local radio", "Phase II"],
  ];
  const tracts = [];
  let cells = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) {
    if (x > 8 - y * 0.4 + rnd() * 1.5) continue;
    const t = { x, y, risk: rnd(), r: Math.floor(rnd() * 4), prog: rnd() };
    tracts.push(t);
    cells += `<rect x="${14 + x * 34}" y="${14 + y * 30}" width="32" height="28" rx="5" data-i="${tracts.length - 1}"/>`;
  }
  const busT = tracts.map((t, i) => i).filter((i) => tracts[i].r === 0 && tracts[i].risk > 0.4);
  const STG = [[90, 110], [200, 190], [150, 60]];
  const busPaths = busT.map((i) => { const t = tracts[i], s = STG[i % 3]; return `<path d="M${30 + t.x * 34} ${28 + t.y * 30} L${s[0]} ${s[1]} L360 40" class="bus"/>`; }).join("") +
    STG.map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="3" class="stg"/>`).join("");
  const ALLOC = [["Buses", 30], ["Shelter beds", 5000], ["Pet spaces", 200], ["Volunteers", 200]];
  const tablet = `
  <div class="dv tablet"><div class="tscr">
    <div class="ttop"><b>County Emergency Management Office</b><span>Milton · 48 h</span><div class="tseg"><b>Who stays</b><b>Buses</b><b>Resources</b><b>Handbooks</b><b>Live</b></div></div>
    <div class="tbody">
      <div class="tmap2"><svg viewBox="0 0 400 270"><rect width="400" height="270" rx="12" class="tsea"/>${cells}<g class="busg">${busPaths}<circle cx="360" cy="40" r="9" class="hub"/><text x="334" y="66" class="hubt">shelter</text></g></svg>
        <div class="tleg"></div></div>
      <div class="tpanel">
        <div class="tp">
          <small class="tid"></small>
          <div class="big"><b class="pst">62%</b><span>likely to stay</span></div>
          <div class="why"><em>Main reasons</em>${REASON.map(([n, c]) => `<div class="wr"><i style="background:${c}"></i><span>${n}</span><b></b></div>`).join("")}</div>
          <div class="comm"><em>Risk communication plan</em><b class="cm1"></b>
            <div class="cgrid"><span><em>Messenger</em><b class="cm2"></b></span><span><em>Channel</em><b class="cm3"></b></span><span><em>When</em><b class="cm4"></b></span></div></div>
        </div>
        <div class="tp">
          <small class="tid">Bus-assisted evacuation · priority order</small>
          <div class="busn"><b>${busT.length} tracts · ${busT.length * 2 + 2} bus runs</b><span>no vehicle and likely to stay · 3 staging points</span></div>
          <div class="blist">${busT.slice(0, 5).map((i, k) => `<div><b>${k + 1}</b><span>Tract 0${500 + i}<em>${60 + Math.round(tracts[i].risk * 140)} riders · pickup ${["9:00", "9:40", "11:00", "13:30", "14:10"][k]} at stop ${(i % 3) + 1}</em></span></div>`).join("")}</div>
          <button class="pri wide">Dispatch routes to drivers</button>
        </div>
        <div class="tp">
          <small class="tid">Allocate across zones · drag to adjust</small>
          ${ALLOC.map(([n, max]) => `<div class="al"><div class="alh"><span>${n}</span><b>—</b></div><input type="range" min="0" max="100" value="60"><div class="zs"><span>Zone A</span><span>Zone B</span><span>Zone C</span></div></div>`).join("")}
          <div class="cov"><em>Residents covered</em><b class="covv">—</b><div class="cbar"><i></i></div></div>
        </div>
        <div class="tp">
          <small class="tid">Community handbook · Tract 0503</small>
          <div class="lng"><b>English</b><b>Español</b><b>Kreyòl</b></div>
          <div class="hb"><div class="hbh"><b class="hbt"></b></div><ol class="hbl"></ol></div>
          <div class="btn2"><button class="sec">Print 1,240 copies</button><button class="pri">Generate for 37 tracts</button></div>
        </div>
        <div class="tp">
          <small class="tid">Live · updated 2 min ago</small>
          <svg class="prog" viewBox="0 0 280 90"><path d="M0 85 C60 80 110 50 280 12" class="exp"/><path class="act" d=""/><text x="4" y="12" class="pt1">evacuated · actual vs expected</text></svg>
          <div class="lag"><em>Lagging communities</em>
            <div class="lr"><span>Tract 0512 · 38% vs 61%</span><b>Send reminder</b></div>
            <div class="lr"><span>Tract 0507 · 41% vs 58%</span><b>Dispatch bus</b></div>
            <div class="lr"><span>Tract 0521 · 47% vs 60%</span><b>Call pastor</b></div></div>
        </div>
      </div>
    </div>
  </div></div>`;

  // ---------------- landscape table: existing products by audience ----------------
  const LAND = [
    ["Public", "#ff9f0a", "FEMA App · FL Know Your Zone · county apps (Ready Pinellas, Broward Emergency Ready) · Florida Storms",
      ["weather alerts & warnings", "look up my evacuation zone", "shelters, routes, checklists", "register vulnerable residents"],
      ["same message for everyone", "no nudge for why people stay (no ride, false alarms, family)", "no before → during → after flow", "no 'is it safe to return?' for my home"]],
    ["Professionals", "#9b7bff", "FLEE 2.0 (agent-based) · HEMP (LSU) · HES behavioral analysis · research ABMs",
      ["simulate evacuation traffic & clearance", "estimate participation for one region", "what-if runs for a single storm"],
      ["research code, not a usable product", "no cross-storm evidence on which policies work", "no best policy mix for a given forecast", "ignores competing / reinforcing mechanisms"]],
    ["Disaster managers", "#2fb7a6", "HURREVAC / HVX (FEMA · NHC · USACE) · WebEOC · Everbridge",
      ["forecast + clearance time → when to order", "incident & resource logging", "mass notification"],
      ["static survey-based behavior assumptions", "no who-stays-and-why by tract", "no targeted messenger / bus planning", "no multilingual handbooks, no live check vs expected"]],
  ];
  const land = `<div class="dv land"><div class="lhd"><span>Audience</span><span>Existing products</span><span>Can do</span><span>Cannot do</span></div>${LAND.map(
    ([a, c, p, yes, no]) => `<div class="lrow" style="--c:${c}"><b>${a}</b><span class="lp">${p}</span><ul class="ly">${yes.map((x) => `<li>${x}</li>`).join("")}</ul><ul class="ln">${no.map((x) => `<li>${x}</li>`).join("")}</ul></div>`
  ).join("")}<div class="lft">Existing tools answer <b>where is the risk and when to order</b>. Ours answer <b>who will stay, why, and which mix of actions gets them out</b>.</div></div>`;

  const box = document.createElement("div");
  box.className = "devs";
  box.innerHTML = [land, phone, laptop, tablet].map((d, i) => `<div class="dslot" data-i="${i}">${d}</div>`).join("");
  stage.append(box);
  const slots = [...box.querySelectorAll(".dslot")];
  const [, P0, P1, P2] = slots;

  // ---------------- interaction state ----------------
  let last = -1, t0 = 0, now = 0;
  const S = [{ v: 0, at: 0, hold: 0 }, { v: 0, at: 0, hold: 0 }, { v: 0, at: 0, hold: 0 }];
  const go = (d, v) => { S[d].v = v; S[d].at = now; };
  const user = (d, v) => { S[d].hold = now + 12; if (v !== undefined) go(d, v); };
  // phone
  const ph = P0.querySelector(".app"), help = ph.querySelector(".modal2");
  ph.querySelectorAll(".tb button").forEach((b, k) => b.addEventListener("click", () => user(0, k)));
  ph.querySelector(".help").addEventListener("click", () => { user(0); help.classList.toggle("on"); });
  help.addEventListener("click", () => help.classList.remove("on"));
  // laptop
  P1.querySelectorAll(".side a").forEach((a, k) => a.addEventListener("click", () => user(1, k)));
  let stF = 0;
  P1.querySelectorAll(".flt b").forEach((b, k) => b.addEventListener("click", () => { user(1); stF = k; }));
  const toggles = [...P1.querySelectorAll(".tg")], on = new Set();
  let manual = false;
  toggles.forEach((tg, k) => tg.addEventListener("click", (e) => { e.preventDefault(); user(1); manual = true; on.has(k) ? on.delete(k) : on.add(k); }));
  // tablet
  P2.querySelectorAll(".tseg b").forEach((b, k) => b.addEventListener("click", () => user(2, k)));
  let sel = 0, lang = 0;
  P2.querySelectorAll(".tmap2 rect[data-i]").forEach((r) => r.addEventListener("click", () => { user(2); sel = +r.dataset.i; }));
  P2.querySelectorAll(".lng b").forEach((b, k) => b.addEventListener("click", () => { user(2); lang = k; }));
  const sliders = [...P2.querySelectorAll(".al input")];
  sliders.forEach((s) => s.addEventListener("input", () => user(2)));

  function fit() {
    const W = stage.clientWidth, H = stage.clientHeight;
    slots.forEach((s) => { const d = s.firstElementChild; s.style.transform = `translate(-50%,-50%) scale(${Math.min(1.05, (W * 0.98) / d.offsetWidth, (H * 0.94) / d.offsetHeight)})`; });
  }
  addEventListener("resize", fit);
  const HB = [
    ["Before Milton: what to do", ["You are in <b>Zone A</b>. Leave by <b>Tuesday 6 PM</b>.", "No car? Bus at <b>St. Mark's church</b>, 9 AM & 2 PM.", "Pets welcome at <b>Riverside High</b>.", "In 2022, water reached <b>6 ft</b> on this street."]],
    ["Antes de Milton: qué hacer", ["Usted está en la <b>Zona A</b>. Salga antes del <b>martes 6 PM</b>.", "¿Sin auto? Autobús en <b>St. Mark's</b>, 9 AM y 2 PM.", "Mascotas bienvenidas en <b>Riverside High</b>.", "En 2022 el agua llegó a <b>6 pies</b> en esta calle."]],
    ["Anvan Milton: sa pou fè", ["Ou nan <b>Zòn A</b>. Kite anvan <b>madi 6 PM</b>.", "Pa gen machin? Bis nan <b>St. Mark's</b>, 9 AM ak 2 PM.", "Bèt yo byenvini nan <b>Riverside High</b>.", "An 2022, dlo te rive <b>6 pye</b> nan lari sa a."]],
  ];

  return {
    resize: fit,
    draw(t) {
      now = t;
      const raw = api.step, step = raw - 1;
      if (raw !== last) { last = raw; t0 = t; slots.forEach((s, i) => s.classList.toggle("on", i === raw)); fit(); S.forEach((s) => { s.v = 0; s.at = t; s.hold = 0; }); manual = false; on.clear(); help.classList.remove("on"); }
      if (step < 0) {
        // stagger rows in when the table appears
        slots[0].querySelectorAll(".lrow,.lft").forEach((r, k) => r.classList.toggle("in", t - t0 > 0.15 + k * 0.35));
        return;
      }
      const s = S[step], auto = t > s.hold, age = t - s.at;

      // ---------- phone ----------
      if (step === 0) {
        if (auto && age > 6) go(0, (s.v + 1) % 3);
        ph.querySelectorAll(".scr").forEach((x, j) => x.classList.toggle("on", j === s.v));
        ph.querySelectorAll(".tb button").forEach((x, j) => x.classList.toggle("on", j === s.v));
        if (auto) help.classList.toggle("on", s.v === 1 && age > 3.5);
        const sec = Math.max(0, 13330 - Math.floor(t));
        ph.querySelector(".cd").textContent = `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      }

      // ---------- laptop ----------
      if (step === 1) {
        const dur = [5, 5, 5, 12, 5];
        if (auto && age > dur[s.v]) { go(1, (s.v + 1) % 5); if (S[1].v === 3) { manual = false; on.clear(); } }
        P1.querySelectorAll(".side a").forEach((a, k) => a.classList.toggle("on", k === s.v));
        P1.querySelectorAll(".view").forEach((v, k) => v.classList.toggle("on", k === s.v));
        if (s.v === 0) {
          if (auto) stF = Math.floor(age / 1.2) % STATES.length;
          P1.querySelectorAll(".flt b").forEach((b, k) => b.classList.toggle("on", k === stF));
          P1.querySelectorAll(".er2").forEach((r) => r.classList.toggle("dim", stF > 0 && r.dataset.st !== STATES[stF]));
        }
        if (s.v === 3) {
          if (!manual) {
            const order = POL.map((p, i) => [p[1] / p[3], i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
            let spent = 0, n = Math.floor((age - 1) / 0.9);
            on.clear();
            for (const i of order) { if (n <= 0) break; if (spent + POL[i][3] <= BUDGET && POL[i][1] > 1.5) { on.add(i); spent += POL[i][3]; n--; } }
          }
          let spent = 0, gain = 0, ci = 0;
          on.forEach((i) => { spent += POL[i][3]; gain += POL[i][1]; ci += POL[i][2] ** 2; });
          const comp = on.has(1) && on.has(4), rein = on.has(2) && on.has(3);
          if (comp) gain -= 1.6; if (rein) gain += 1.2;
          toggles.forEach((tg, i) => tg.classList.toggle("on", on.has(i)));
          P1.querySelector(".bu").textContent = spent;
          P1.querySelector(".bud").classList.toggle("over", spent > BUDGET);
          P1.querySelector(".mix").textContent = `${Math.round(41 + gain)}%`;
          P1.querySelector(".ciw").textContent = `± ${Math.round(Math.sqrt(ci + 4))}`;
          P1.querySelector(".cmp2").classList.toggle("on", comp);
          P1.querySelector(".rei").classList.toggle("on", rein);
          P1.querySelectorAll(".stay i").forEach((b, k) => (b.style.width = `${STAY[k][1] * 2.4 * (1 - gain / 60) * (k === 0 && on.has(1) ? 0.55 : 1) * (k === 3 && on.has(2) ? 0.5 : 1)}px`));
        }
      }

      // ---------- tablet ----------
      if (step === 2) {
        if (auto && age > 6) go(2, (s.v + 1) % 5);
        if (auto) { sel = [5, 12, 3, 20, 9][Math.floor(age / 2) % 5] % tracts.length; lang = Math.floor(age / 2) % 3; }
        P2.querySelectorAll(".tseg b").forEach((b, k) => b.classList.toggle("on", k === s.v));
        P2.querySelectorAll(".tp").forEach((p, k) => p.classList.toggle("on", k === s.v));
        P2.querySelector(".busg").classList.toggle("on", s.v === 1);
        // map colouring depends on the view
        const live = s.v === 4;
        P2.querySelectorAll(".tmap2 rect[data-i]").forEach((r) => {
          const tr = tracts[+r.dataset.i];
          let fill;
          if (live) { const lagv = tr.prog - Math.min(1, age / 6) * 0.6; fill = lagv < 0.2 ? `rgba(255,69,58,${0.25 + (0.2 - lagv) * 1.2})` : `rgba(48,209,88,${0.2 + tr.prog * 0.6})`; }
          else if (s.v === 1) fill = busT.includes(+r.dataset.i) ? "rgba(10,132,255,.75)" : "rgba(142,142,147,.15)";
          else fill = `rgba(255,69,58,${(0.12 + tr.risk * 0.75).toFixed(2)})`;
          r.setAttribute("fill", fill);
          r.classList.toggle("sel", s.v === 0 && +r.dataset.i === sel);
        });
        P2.querySelector(".tleg").innerHTML = live ? '<span><i style="background:rgba(48,209,88,.7)"></i>on track</span><span><i style="background:rgba(255,69,58,.8)"></i>behind expected</span>'
          : s.v === 1 ? '<span><i style="background:rgba(10,132,255,.75)"></i>needs bus</span><span><i class="sq"></i>staging point</span>'
          : '<span><i style="background:rgba(255,69,58,.15)"></i>likely to leave</span><span><i style="background:rgba(255,69,58,.85)"></i>likely to stay</span>';
        if (s.v === 0) {
          const tr = tracts[sel] || tracts[0];
          P2.querySelector(".tid").textContent = `Tract 0${500 + sel} · ${(600 + Math.round(tr.risk * 1400)).toLocaleString()} households`;
          P2.querySelector(".pst").textContent = `${Math.round(20 + tr.risk * 60)}%`;
          const w = REASON.map((_, k) => (k === tr.r ? 0.55 : 0.1 + 0.25 * Math.abs(Math.sin(sel * 1.3 + k))));
          const sum = w.reduce((a, b) => a + b, 0);
          P2.querySelectorAll(".wr b").forEach((b, k) => (b.style.width = `${(w[k] / sum) * 100}%`));
          const R = REASON[tr.r];
          P2.querySelector(".cm1").textContent = R[2]; P2.querySelector(".cm2").textContent = R[3];
          P2.querySelector(".cm3").textContent = R[4]; P2.querySelector(".cm4").textContent = R[5];
        }
        if (s.v === 2) {
          if (auto) sliders.forEach((sl, k) => (sl.value = String(Math.round(55 + 30 * Math.sin(t * 0.7 + k)))));
          let cov = 0;
          sliders.forEach((sl, k) => { const v = +sl.value / 100; cov += v; sl.parentElement.querySelector("b").textContent = `${Math.round(v * ALLOC[k][1]).toLocaleString()} / ${ALLOC[k][1].toLocaleString()}`; });
          const pct = Math.round(45 + (cov / 4) * 50);
          P2.querySelector(".covv").textContent = `${pct}%`; P2.querySelector(".cbar i").style.width = `${pct}%`;
        }
        if (s.v === 3) {
          P2.querySelectorAll(".lng b").forEach((b, k) => b.classList.toggle("on", k === lang));
          P2.querySelector(".hbt").textContent = HB[lang][0];
          P2.querySelector(".hbl").innerHTML = HB[lang][1].map((x) => `<li>${x}</li>`).join("");
        }
        if (live) {
          const f = Math.min(1, age / 6), pts = [];
          for (let i = 0; i <= 20 * f; i++) { const x = i * 14, y = 85 - (x / 280) ** 1.4 * 62 - Math.sin(i) * 2; pts.push(`${x},${y.toFixed(1)}`); }
          P2.querySelector(".prog .act").setAttribute("d", pts.length > 1 ? "M" + pts.join("L") : "");
        }
      }
    },
  };
};
