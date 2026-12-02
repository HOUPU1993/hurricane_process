// 08 · Existing products vs. three application concepts.
// Step 0 = landscape table; 1 = public phone; 2 = professionals laptop; 3 = disaster managers desktop.
// Views auto-play; tabs, chips and controls can be clicked (a click pauses auto-play for 12 s).
ANIM.tools = (ctx, api) => {
  const stage = api.el.parentElement;
  api.el.style.visibility = "hidden";
  const GEO = window.EVENTS, FW = window.FRAMEWORK;
  const EVS = GEO ? GEO.events : [];
  const EV = (n) => EVS.find((e) => e.name === n);
  const ico = {
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
    car: '<path d="M5 16h14l-1.5-6h-11L5 16zM7 16v2M17 16v2M4 13h16"/>',
    home: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
  };
  const I = (k) => `<svg viewBox="0 0 24 24" class="ic">${ico[k]}</svg>`;
  const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------- block-group helpers (real geometry, modelled values) ----------------
  function zrank(z) {
    z = String(z || "");
    if (/Coastal/.test(z)) return 0;
    let m = z.match(/Phase (I+)/); if (m) return m[1].length - 1;
    m = z.match(/Zip-Zone ([A-C])/); if (m) return m[1].charCodeAt(0) - 64;
    m = z.match(/Cat (\d)/); if (m) return +m[1] - 1;
    m = z.match(/Zone (\d)/); if (m) return +m[1] - 1;
    const c = z.charCodeAt(0) - 65;
    return c >= 0 && c < 6 ? c : 3;
  }
  const centroid = (c) => { const r = c.r[0] || [[0, 0]]; return r.reduce((a, q) => [a[0] + q[0] / r.length, a[1] + q[1] / r.length], [0, 0]); };
  // observed-style evacuation rate per block group: higher in inner zones and close to the track
  const rateOf = (c, i) => U.clamp(0.66 - 0.085 * zrank(c.z) - (c.d || 0) / 500 + (hash(i) - 0.5) * 0.28, 0.04, 0.9);
  // dominant stay driver (spatially smooth) and likelihood to stay
  const DRV = [["M3 Emotional attachment", "#9b7bff", "long tenure, attachment to home"], ["M1 Hurricane experience", "#2fb7a6", "false alarms, optimistic bias"],
    ["M2 Property attachment", "#f2b84b", "active mortgage, house characteristics"], ["M6 Other constraints", "#8b919c", "no vehicle, traffic"]];
  const drvOf = (c) => { const [x, y] = centroid(c); return Math.floor(((Math.sin(x * 6.1) + Math.cos(y * 7.3) + 2) / 4) * 3.999); };
  const ramp = (v) => { const a = [255, 237, 213], b = [194, 65, 12], k = U.clamp(v / 0.8, 0, 1); return `rgb(${a.map((q, j) => Math.round(q + (b[j] - q) * k)).join(",")})`; };

  const proj = new Map();
  function project(ev, W, H) {
    const key = ev.id + W + "x" + H;
    if (proj.has(key)) return proj.get(key);
    let b = [1e9, 1e9, -1e9, -1e9];
    ev.cbg.forEach((c) => c.r.forEach((r) => r.forEach(([x, y]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; })));
    const kx = 0.9, s = Math.min((W - 16) / ((b[2] - b[0]) * kx), (H - 16) / (b[3] - b[1]));
    const ox = (W - (b[2] - b[0]) * kx * s) / 2, oy = (H - (b[3] - b[1]) * s) / 2;
    const P = ([x, y]) => [ox + (x - b[0]) * kx * s, oy + (b[3] - y) * s];
    const out = { P, polys: ev.cbg.map((c) => c.r.map((r) => r.map(P))), land: GEO.states.map((st) => st.r.map((r) => r.map(P))) };
    proj.set(key, out);
    return out;
  }
  function paintMap(cv, ev, colorOf, opts = {}) {
    if (!ev) return;
    const W = cv.clientWidth || +cv.dataset.w, H = cv.clientHeight || +cv.dataset.h;
    if (cv.width !== W * 2) { cv.width = W * 2; cv.height = H * 2; }
    const g = cv.getContext("2d"), pr = project(ev, W, H);
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = opts.sea || "#e8eef5"; g.fillRect(0, 0, W, H);
    g.fillStyle = opts.land || "#f7f7f5"; g.strokeStyle = opts.coast || "#cfd5dc"; g.lineWidth = 0.6;
    pr.land.forEach((st) => st.forEach((r) => { g.beginPath(); r.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); }));
    pr.polys.forEach((rs, i) => {
      const col = colorOf(ev.cbg[i], i); if (!col) return;
      g.fillStyle = col;
      rs.forEach((r) => { g.beginPath(); r.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); });
    });
    if (opts.track) {
      g.strokeStyle = opts.track; g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath();
      ev.track.forEach((q, k) => { const [x, y] = pr.P(q); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
    }
    if (opts.sel !== undefined && ev.cbg[opts.sel]) {
      g.strokeStyle = "#111827"; g.lineWidth = 2;
      pr.polys[opts.sel].forEach((r) => { g.beginPath(); r.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); });
      const [cx, cy] = pr.P(centroid(ev.cbg[opts.sel]));
      g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.stroke();
    }
  }

  // =====================================================================
  // 0 · LANDSCAPE TABLE: one typical product per audience
  // =====================================================================
  const LAND = [
    ["Public", "#ff9f0a", "FEMA App", "FEMA · national",
      ["weather alerts & warnings", "find open shelters nearby", "preparedness checklists & tips", "apply for disaster assistance"],
      ['<b>No phase-specific needs</b>',
        '<i>Before</i> hurricane basics · risk at my address · shelter rules (pets, visits, facilities, process) · shelter matched to my family · neighbors for carpool & mutual aid',
        '<i>During</i> alerts · open shelters · route · coordinated evacuation (carpool, county bus) · shelter booking · phone-call alerts · emergency help if staying',
        '<i>After</i> safe to return? · damage to my home · rebuilding funds']],
    ["Professionals", "#9b7bff", "FLEE 2.0", "agent-based evacuation model",
      ["simulate orders, evacuation rates & traffic", "reproduce the spatial pattern of evacuation", "what-if scenarios for one region", "validate against Irma, Dorian, Ian"],
      ["no motivation-informed vulnerability map", "no historical evacuation rate for every block group (17 storms)"]],
    ["Disaster managers", "#2fb7a6", "HURREVAC / HVX", "FEMA · NHC · USACE",
      ["overlay NHC forecast & storm surge", "clearance time → when to order", "decision timeline", "training & exercise mode"],
      ["<i>Policy evaluation</i> past orders, resources, buses and how well each worked",
        "<i>Scenario simulation</i> storm + order type + issue time + block-group motivation & demographics → predicted evacuation",
        "<i>Shelters</i> registrations → expected arrivals → resources",
        "<i>Live tracking</i> which communities have left, which have not",
        "<i>Public alerts</i> push hurricane updates to the public app"]],
  ];
  const land = `<div class="dv land"><div class="lhd"><span>Audience</span><span>Typical product</span><span>Can do</span><span>Cannot do</span></div>${LAND.map(
    ([a, c, p, sub, yes, no]) => `<div class="lrow" style="--c:${c}"><b>${a}</b><span class="lp"><b>${p}</b>${sub}</span><ul class="ly">${yes.map((x) => `<li>${x}</li>`).join("")}</ul><ul class="ln">${no.map((x) => `<li>${x}</li>`).join("")}</ul></div>`
  ).join("")}<div class="lft">Existing tools answer <b>where is the risk and when to order</b>. Ours answer <b>who will stay, why, and which mix of actions gets them out</b>.</div></div>`;

  // =====================================================================
  // 1 · PUBLIC (phone): Before · During · After, each with sub-screens
  // =====================================================================
  const row = (a, b, c = "") => `<div class="nb"><i style="background:${c || "#d1d1d6"}">${a[0]}</i><span><b>${a}</b><em>${b}</em></span></div>`;
  const PH = [
    ["Before", [
      ["My risk", `<small class="where">1420 Gulf Dr · Fort Myers Beach</small>
        <div class="ans"><em>Your hurricane risk</em><b class="ora">High</b><span>Zone A · surge up to 9 ft · flooded in Ian 2022</span></div>
        <div class="cardx"><span class="ct">Hurricane 101</span><div class="chips"><b>Watch vs. warning</b><b>What is storm surge?</b><b>When should I leave?</b><b>Build a kit</b></div></div>
        <div class="nudge"><b>3 shelters within 5 miles</b><span>tap "My shelter" to see which fits your family</span></div>`],
      ["My shelter", `<div class="cardx kv"><span>My household</span><b>3 people · Abuela (wheelchair) · dog Lucky</b></div>
        <div class="cardx match"><span class="ct">Best match for your family</span><b>Riverside High · 4.2 mi</b>
          <div class="ok"><span>✓ pets</span><span>✓ wheelchair access</span><span>✓ medical staff</span></div>
          <div class="chips sm"><b>cots</b><b>generator</b><b>meals</b><b>showers</b></div></div>
        <div class="cardx kv"><span>What to expect</span><b>check in → show ID → cot assigned → pet area</b></div>
        <button class="pri wide">Book a visit · Sat 10 AM</button>`],
      ["Neighbors", `<div class="cardx kv"><span>Gulf Dr neighbors on the app</span><b>14 households within ½ mile</b></div>
        <div class="cardx nbl">${row("Carlos R.", "SUV · offers 3 seats", "#30d158")}${row("Mei L.", "needs a ride · 2 people", "#ff9f0a")}${row("Ruth & Joe", "generator · can check on elders", "#0a84ff")}${row("Ana P.", "Spanish-speaking · has a dog", "#bf5af2")}</div>
        <button class="pri wide">Join the Gulf Dr carpool group</button>`],
    ]],
    ["During", [
      ["Leave", `<small class="where">Mandatory evacuation · County Emergency Management</small>
        <div class="ans red"><em>Leave by 6:00 PM</em><b class="cd">3:42:10</b><span>Zone A · surge up to 12 ft</span></div>
        <div class="cardx kv"><span>Route to Riverside High</span><b>38 min via SR-31 · avoid I-75 (heavy)</b></div>
        <div class="cardx kv ok2"><span>Shelter spot reserved</span><b>#A142 · 3 people + dog · 42% full</b></div>`],
      ["Ride", `<div class="cardx kv"><span>Carpool · from your neighbor group</span><b>Carlos R. · leaves 4:30 PM · 1 seat left</b></div>
        <div class="cardx kv"><span>County bus · wheelchair lift</span><b>St. Mark's church · 2:00 PM · 11 seats</b></div>
        <div class="cardx kv"><span>Phone-call alerts</span><b>on for Abuela's landline · called 10:05 AM</b></div>
        <div class="nudge"><b>7 of 10 neighbors on your street have left</b><span>neighbors' choices matter to you</span></div>`],
      ["Staying", `<div class="ans amber"><em>Not leaving?</em><b>Shelter in place</b><span>interior room, no windows · water & medicine for 3 days</span></div>
        <div class="cardx kv"><span>Nearest refuge if water rises</span><b>Fire Station 31 · 0.8 mi</b></div>
        <div class="cardx kv"><span>Rescue line · county</span><b>request rescue · share live location</b></div>
        <button class="pri wide help">I need help now</button>
        <div class="modal2"><div class="grab"></div><b>What do you need?</b>
          <div class="opt">${I("car")}<span>Rescue · water rising</span></div><div class="opt">${I("shield")}<span>Medical assistance</span></div>
          <div class="opt">${I("home")}<span>Roof or structure damage</span></div><div class="opt">${I("shield")}<span>Call my emergency contacts</span></div></div>`],
    ]],
    ["After", [
      ["Return", `<small class="where">Updated 8 min ago</small>
        <div class="ans amber"><em>Is it safe to go home?</em><b>Not yet</b><span>expected Saturday</span></div>
        <div class="cardx risk"><span class="ct">Risk at your address</span>
          <div><i class="r"></i>Road flooding · 0.3 m, receding</div><div><i class="r"></i>Power · out</div><div><i class="y"></i>Bridge · inspection pending</div><div><i class="g"></i>Water · safe</div></div>`],
      ["My home", `<div class="cardx satc"><span class="ct">Your home · satellite check, Oct 11</span>
          <svg viewBox="0 0 260 110"><rect width="260" height="110" rx="10" fill="#cfd8c4"/><rect x="0" y="70" width="260" height="40" fill="#b9c4cf"/><rect x="88" y="22" width="84" height="50" rx="3" fill="#8a7f72"/><path d="M88 22l42-14 42 14z" fill="#6f655b"/><circle cx="150" cy="18" r="9" fill="none" stroke="#ff3b30" stroke-width="2.5"/></svg>
          <b>Roof · minor damage · no water inside</b></div>
        <div class="cardx kv"><span>Your street</span><b>debris pickup Tuesday · power crews on site</b></div>`],
      ["Funding", `<div class="fema"><b>FEMA Individual Assistance</b><div class="stp"><i class="d"></i><i class="d"></i><i></i><i></i></div><em>Step 2 of 4 · upload photos</em></div>
        <div class="cardx kv"><span>Florida housing reconstruction funds</span><b>likely eligible · apply by Dec 15</b></div>
        <div class="cardx kv"><span>SBA disaster loan</span><b>low-interest · repairs & contents</b></div>
        <button class="pri wide">Start my application</button>`],
    ]],
  ];
  const phone = `
  <div class="dv phone2"><div class="app a1" style="--acc:#ff9f0a">
    <div class="sb"><b>9:41</b><span class="isl"></span><span class="sbr"><i></i><i></i><i></i><em style="background:#1c1c1e"></em></span></div>
    ${PH.map(([, subs], p) => `<div class="scr" data-p="${p}"><div class="pseg">${subs.map(([n]) => `<b>${n}</b>`).join("")}</div>${subs.map(([, h]) => `<div class="psub">${h}</div>`).join("")}</div>`).join("")}
    <div class="tb">${PH.map(([n], p) => `<button>${I(["shield", "car", "home"][p])}<span>${n}</span></button>`).join("")}</div>
  </div></div>`;

  // =====================================================================
  // 2 · PROFESSIONALS (desktop): CBG rates · vulnerability · mechanisms · data
  // =====================================================================
  const RSTORMS = ["Ian", "Milton", "Helene", "Ida", "Beryl"].filter(EV);
  const mechRows = (FW ? FW.mechs : []).map((m, j) => {
    const n = new Set();
    (function walk(x) { Object.keys(x.cites || {}).forEach((k) => n.add(k)); (x.children || []).forEach(walk); })(m);
    const dir = { "+": "↑ raises", "-": "↓ lowers", "±": "↕ mixed", "?": "? unclear" }[m.sign] || "?";
    const strip = EVS.map((_, i) => { const v = Math.sin(j * 2.3 + i * 0.9); return `<i style="opacity:${(0.25 + 0.75 * Math.abs(v)).toFixed(2)};background:${m.sign === "±" ? (v > 0 ? "#16a34a" : "#dc2626") : m.sign === "-" ? "#dc2626" : m.sign === "+" ? "#16a34a" : "#9ca3af"}"></i>`; }).join("");
    return `<div class="mr"><span><b>${m.code}</b> ${m.short}</span><em class="dir">${dir}</em><div class="strip">${strip}</div><small>${n.size} papers</small></div>`;
  }).join("");
  const laptop = `
  <div class="dv laptop"><div class="mscr"><div class="desk">
    <div class="side">
      <div class="brand">Evac<b>Insight</b></div>
      <a>Evacuation rates</a><a>Vulnerability map</a><a>Mechanisms</a><a>Data & insights</a>
      <div class="sfoot">17 hurricanes · 5 states · 13,338 block groups</div>
    </div>
    <div class="main">
      <div class="view">
        <div class="vh"><b>Evacuation rate by block group</b><span>share of residents who left · every proxy block group · 17 storms</span></div>
        <div class="flt">${RSTORMS.map((n) => `<b>${n} ${EV(n).year}</b>`).join("")}</div>
        <div class="pgrid"><canvas class="pmap r0" data-w="470" data-h="380"></canvas>
          <div class="pcol"><div class="bigs"><em class="sn"></em><b class="sr"></b><span>left, across <b class="sc"></b> block groups</span></div>
            <div class="zb"><em>By evacuation zone</em><div class="zbl"></div></div>
            <div class="grad"><span>0%</span><i></i><span>80%</span></div></div></div>
      </div>
      <div class="view">
        <div class="vh"><b>Motivation-informed vulnerability</b><span>who is likely to stay · and the motivation that keeps them</span></div>
        <div class="pgrid"><canvas class="pmap r1" data-w="470" data-h="380"></canvas>
          <div class="pcol"><div class="dlg">${DRV.map(([n, c, w]) => `<div><i style="background:${c}"></i><span><b>${n}</b><em>${w}</em></span><small></small></div>`).join("")}</div>
            <div class="selc"><em>Selected block group</em><b class="sid"></b><div class="sst"></div><span class="sdr"></span></div></div></div>
      </div>
      <div class="view">
        <div class="vh"><b>Mechanisms</b><span>direction · consistency across the 17 storms · evidence in the literature</span></div>
        <div class="mech"><div class="mh"><span>Mechanism</span><span>Effect</span><span>Across storms (2019 → 2024)</span><span>Evidence</span></div>${mechRows}</div>
      </div>
      <div class="view">
        <div class="vh"><b>Data & insights</b><span>open block-group panel for research and industry</span></div>
        <div class="ins">
          <div><em>Ask the panel</em><b>Does peer evacuation matter more in Phase II than Phase I?</b></div>
          <div><em>Ask the panel</em><b>Which block groups stay even under a mandatory order, and why?</b></div>
          <div><em>Ask the panel</em><b>Does a damaging storm reset false-alarm fatigue?</b></div>
        </div>
        <div class="dset"><div><b>Block-group panel</b><span>13,338 rows · rates by phase · zone · motivation scores · demographics</span></div>
          <div><b>Vulnerability layer</b><span>GeoJSON / tiles · stay likelihood × dominant motivation</span></div></div>
        <div class="bbtn"><button class="pri">Download CSV</button><button class="sec">API access</button><button class="sec">Cite</button></div>
      </div>
    </div>
  </div></div><div class="stand"></div></div>`;

  // =====================================================================
  // 3 · DISASTER MANAGERS (desktop): policy evaluation · simulator · shelters · live · alerts
  // =====================================================================
  const HIST = [
    // policy, group, effect pp, CI half, storms used
    ["Mandatory order ≥ 72 h before landfall", "Order", 9.4, 2.1, 12],
    ["Mandatory order < 48 h", "Order", 3.1, 2.0, 9],
    ["Voluntary order only", "Order", 0.8, 1.6, 14],
    ["County buses from staging points", "Buses", 6.2, 1.8, 9],
    ["Shelter beds pre-positioned near zone A", "Resources", 3.4, 1.7, 7],
    ["Pet-friendly shelters", "Resources", 4.1, 1.5, 8],
    ["Contraflow on interstates", "Resources", 2.2, 2.4, 4],
  ];
  const SHEL = [["Riverside High", 820, 0.74, 1200], ["Lehigh Acres MS", 640, 0.69, 900], ["Estero Rec Center", 510, 0.81, 600], ["Germain Arena", 1450, 0.62, 2500], ["Fort Myers HS", 380, 0.77, 700]];
  const milton = EV("Milton");
  const monitor = `
  <div class="dv monitor"><div class="mscr"><div class="ops">
    <div class="otop"><b>County Emergency Management Office</b><span>Milton · 48 h</span>
      <div class="otab"><b>Policy evaluation</b><b>Scenario simulator</b><b>Shelters</b><b>Live tracking</b><b>Public alerts</b></div></div>
    <div class="obody">
      <div class="ov">
        <div class="oh"><b>What worked in past storms</b><span>change in evacuation rate (pp) · 95% CI · 17 storms, 5 states</span></div>
        <div class="flt fg"><b>All</b><b>Order</b><b>Buses</b><b>Resources</b></div>
        <div class="forest">${HIST.map(([n, g, e, ci, k]) => `<div class="fr" data-g="${g}"><span>${n}<em>${g} · used in ${k} of 17 storms</em></span><div class="fx"><i class="z"></i><i class="ci" style="left:${((e - ci + 2) / 14) * 100}%;width:${((2 * ci) / 14) * 100}%"></i><i class="pt" style="left:${((e + 2) / 14) * 100}%"></i></div><b>+${e.toFixed(1)}</b></div>`).join("")}
          <div class="fax"><span>−2</span><span>0</span><span>+12 pp</span></div></div>
      </div>
      <div class="ov">
        <div class="sim">
          <div class="ctl">
            <div class="cg"><em>Storm</em><b>Milton forecast · Cat 3 · landfall in 60 h</b></div>
            <div class="cg"><em>Order type</em><div class="seg so"><b>Voluntary</b><b>Mandatory</b></div></div>
            <div class="cg"><em>Issued before landfall</em><div class="seg st"><b>96 h</b><b>72 h</b><b>48 h</b><b>24 h</b></div></div>
            <div class="cg"><em>Zones ordered</em><div class="seg sz"><b>A</b><b>A–B</b><b>A–C</b><b>A–E</b></div></div>
            <div class="cg"><em>County buses</em><input class="sb2" type="range" min="0" max="60" value="20"><small class="sbv"></small></div>
            <div class="cg mut">model inputs: block-group motivation profile · demographics · 17-storm history</div>
          </div>
          <canvas class="omap m1" data-w="400" data-h="420"></canvas>
          <div class="out">
            <em>Predicted evacuation</em><b class="pv">—</b><small class="pci"></small>
            <div class="ol"><span>Residents leaving</span><b class="pl">—</b></div>
            <div class="ol"><span>Still likely to stay</span><b class="ps">—</b></div>
            <div class="odr"><em>Why they stay</em>${DRV.map(([n, c]) => `<div><i style="background:${c}"></i><span>${n.split(" ").slice(1).join(" ")}</span><b></b></div>`).join("")}</div>
            <div class="grad"><span>0%</span><i></i><span>80%</span></div>
          </div>
        </div>
      </div>
      <div class="ov">
        <div class="oh"><b>Shelter arrivals & resources</b><span>registrations in the public app → expected arrivals (past show-up rates by block group)</span></div>
        <div class="shl"><div class="shh"><span>Shelter</span><span>Registered</span><span>Expected arrivals</span><span>Capacity</span></div>
          ${SHEL.map(([n, r, k, cap]) => `<div class="shr"><span>${n}</span><b>${r.toLocaleString()}</b><div class="sbar"><i style="width:${((r * k) / cap) * 100}%"></i><em>${Math.round(r * k).toLocaleString()} ± ${Math.round(r * 0.06)}</em></div><small>${cap.toLocaleString()}</small></div>`).join("")}</div>
        <div class="rsc"><div><em>Cots</em><b data-k="1">0</b></div><div><em>Meals / day</em><b data-k="3">0</b></div><div><em>Medical staff</em><b data-k="0.012">0</b></div><div><em>Pet crates</em><b data-k="0.14">0</b></div><div><em>Volunteers</em><b data-k="0.05">0</b></div></div>
      </div>
      <div class="ov">
        <div class="live">
          <canvas class="omap m3" data-w="400" data-h="430"></canvas>
          <div class="lcol"><div class="oh"><b>Who has left</b><span>by community · app check-ins ("I've left") + aggregated mobility</span></div>
            <svg class="prog" viewBox="0 0 280 90"><path d="M0 85 C60 80 110 50 280 12" class="exp"/><path class="act" d=""/><text x="4" y="12" class="pt1">evacuated · actual vs expected</text></svg>
            <div class="lag"><em>Behind expected</em>
              <div class="lr"><span>Pine Island · 38% vs 61%</span><b>Send reminder</b></div>
              <div class="lr"><span>Iona · 41% vs 58%</span><b>Dispatch bus</b></div>
              <div class="lr"><span>San Carlos Park · 47% vs 60%</span><b>Call pastor</b></div></div>
            <div class="tleg"><span><i style="background:#30d158"></i>on track</span><span><i style="background:#ff453a"></i>behind expected</span></div></div>
        </div>
      </div>
      <div class="ov">
        <div class="oh"><b>Send to the public app</b><span>targeted by zone, language and need · push, phone call and SMS</span></div>
        <div class="alr">
          <div class="cmp">
            <div class="cg"><em>Message</em><div class="msg">Mandatory evacuation for Zones A–B. Leave by 6 PM Tuesday. County buses at St. Mark's church 9 AM & 2 PM. Pets welcome at Riverside High.</div></div>
            <div class="cg"><em>Send to</em><div class="chips tg2"><b>Zone A</b><b>Zone B</b><b>Español</b><b>Kreyòl</b><b>No-vehicle block groups</b><b>Registered for bus</b></div></div>
            <div class="cg"><em>Channels</em><div class="chips ch2"><b>App push</b><b>Phone call</b><b>SMS</b></div></div>
            <div class="reach"><span><b class="ra">0</b> app users</span><span><b class="rb">0</b> phone calls</span><button class="pri snd">Send</button></div>
          </div>
          <div class="pvw"><div class="pph"><div class="pnt"><b>County Emergency Management</b><span>Mandatory evacuation for Zones A–B. Leave by 6 PM Tuesday. County buses at St. Mark's 9 AM & 2 PM.</span></div></div></div>
        </div>
      </div>
    </div>
  </div></div><div class="stand"></div></div>`;

  // ---------------- mount ----------------
  const box = document.createElement("div");
  box.className = "devs";
  box.innerHTML = [land, phone, laptop, monitor].map((d, i) => `<div class="dslot" data-i="${i}">${d}</div>`).join("");
  stage.append(box);
  const slots = [...box.querySelectorAll(".dslot")];
  const [, P0, P1, P2] = slots;
  let panelsClick;
  const $ = (el, q) => el.querySelector(q), $$ = (el, q) => [...el.querySelectorAll(q)];

  // ---------------- interaction state ----------------
  let last = -1, t0 = 0, now = 0;
  const S = [0, 1, 2].map(() => ({ v: 0, at: 0, hold: 0, sub: 0, subAt: 0 }));
  const go = (d, v) => { S[d].v = v; S[d].at = now; S[d].sub = 0; S[d].subAt = now; };
  const user = (d, v) => { S[d].hold = now + 12; if (v !== undefined) go(d, v); };

  // phone
  const ph = $(P0, ".app"), help = $(ph, ".modal2");
  $$(ph, ".tb button").forEach((b, k) => b.addEventListener("click", () => user(0, k)));
  $$(ph, ".scr").forEach((scr) => $$(scr, ".pseg b").forEach((b, k) => b.addEventListener("click", () => { user(0); S[0].sub = k; S[0].subAt = now; })));
  $(ph, ".help").addEventListener("click", (e) => { e.stopPropagation(); user(0); help.classList.toggle("on"); });
  help.addEventListener("click", () => help.classList.remove("on"));

  // laptop
  $$(P1, ".side a").forEach((a, k) => a.addEventListener("click", () => user(1, k)));
  let storm = 0, selV = 0;
  $$(P1, ".flt b").forEach((b, k) => b.addEventListener("click", () => { user(1); storm = k; }));

  // desktop
  $$(P2, ".otab b").forEach((b, k) => b.addEventListener("click", () => user(2, k)));
  let grp = 0;
  $$(P2, ".fg b").forEach((b, k) => b.addEventListener("click", () => { user(2); grp = k; }));
  const sim = { o: 1, t: 1, z: 2, bus: 20 };
  const segs = { so: "o", st: "t", sz: "z" };
  Object.entries(segs).forEach(([cls, key]) => $$(P2, `.${cls} b`).forEach((b, k) => b.addEventListener("click", () => { user(2); sim[key] = k; })));
  const busIn = $(P2, ".sb2");
  busIn.addEventListener("input", () => { user(2); sim.bus = +busIn.value; });
  const tg2 = $$(P2, ".tg2 b"), ch2 = $$(P2, ".ch2 b"), tgOn = new Set([0, 1, 2]), chOn = new Set([0]);
  tg2.forEach((b, k) => b.addEventListener("click", () => { user(2); tgOn.has(k) ? tgOn.delete(k) : tgOn.add(k); }));
  ch2.forEach((b, k) => b.addEventListener("click", () => { user(2); chOn.has(k) ? chOn.delete(k) : chOn.add(k); }));

  panelsClick = () => panels.forEach((p, d) => $$(p, ".fi").forEach((f) => f.addEventListener("click", () => {
    user(d, +f.dataset.v);
    if (d === 0) { S[0].sub = +f.dataset.s; S[0].subAt = now; }
  })));
  function fit() {
    const W = stage.clientWidth, H = stage.clientHeight, PW = 260;
    const open = hov && last > 0;
    slots.forEach((s, i) => {
      const d = s.firstElementChild, aw = open && i > 0 ? W - PW - 28 : W;
      const sc = Math.min(1.05, (aw * 0.98) / d.offsetWidth, (H * 0.94) / d.offsetHeight), dx = (aw - W) / 2;
      s.style.transform = `translate(calc(-50% + ${dx}px),-50%) scale(${sc})`;
    });
    panels.forEach((p, k) => p.classList.toggle("on", open && k === last - 1));
  }
  addEventListener("resize", fit);
  // ---------------- feature panels: can-do + cannot-do from the table, linked to the demo views ----------------
  // [label, view, sub (phone only) | -1, existing product that already has it or ""]
  const FEAT = [
    { c: "#ff9f0a", base: "FEMA App", groups: [
      ["Before", [["Hurricane basics", 0, 0], ["Preparedness checklists", 0, 0, "FEMA App"], ["Risk at my address", 0, 0], ["Shelter rules · pets, visits, facilities, process", 0, 1], ["Shelter matched to my family", 0, 1], ["Neighbors for carpool & mutual aid", 0, 2]]],
      ["During", [["Weather alerts & warnings", 1, 0, "FEMA App"], ["Open shelters nearby", 1, 0, "FEMA App"], ["Route to shelter", 1, 0], ["Shelter booking", 1, 0], ["Coordinated evacuation · carpool, county bus", 1, 1], ["Phone-call alerts", 1, 1], ["Emergency help if staying", 1, 2]]],
      ["After", [["Is it safe to return?", 2, 0], ["Damage to my home", 2, 1], ["Disaster assistance", 2, 2, "FEMA App"], ["Rebuilding funds", 2, 2]]],
    ] },
    { c: "#9b7bff", base: "FLEE 2.0", groups: [
      ["Evacuation rates", [["Observed rate for every block group · 17 storms", 0], ["Spatial pattern of evacuation", 0, -1, "FLEE 2.0"], ["Benchmarks to validate models", 0, -1, "FLEE 2.0"]]],
      ["Vulnerability", [["Who is likely to stay", 1], ["Motivation that keeps them", 1]]],
      ["Mechanisms", [["Direction & consistency across storms", 2], ["Evidence from the literature", 2]]],
      ["Data", [["What-if questions on the panel", 3, -1, "FLEE 2.0"], ["Open block-group data & API", 3]]],
    ] },
    { c: "#2fb7a6", base: "HURREVAC", groups: [
      ["Plan", [["Policy evaluation · past orders, buses, resources", 0]]],
      ["Decide", [["NHC forecast & storm surge", 1, -1, "HURREVAC"], ["When to order · clearance time", 1, -1, "HURREVAC"], ["Scenario simulation · order type, timing, zones, buses", 1], ["Predicted evacuation from motivation & demographics", 1], ["Training & exercise mode", 1, -1, "HURREVAC"]]],
      ["Respond", [["Shelter arrivals from registrations", 2], ["Resources to prepare", 2], ["Live tracking · who has left", 3], ["Public alerts to the app", 4]]],
    ] },
  ];
  const panels = FEAT.map((F, d) => {
    const el = document.createElement("div");
    el.className = "feat";
    el.style.setProperty("--c", F.c);
    el.innerHTML = `<div class="fh"><b>Features</b><span><i class="nw"></i>new <i class="ex"></i>also in ${F.base}</span></div>` +
      F.groups.map(([g, items]) => `<div class="fg2"><em>${g}</em>${items.map(([n, v, sub = -1, ex = ""]) => `<div class="fi${ex ? " ex" : ""}" data-v="${v}" data-s="${sub}"><i></i><span>${n}</span></div>`).join("")}</div>`).join("");
    stage.append(el);
    return el;
  });
  let hov = false, hovT = 0;
  const setHov = (h) => { clearTimeout(hovT); if (h === hov) return; hov = h; fit(); };
  panelsClick();
  stage.addEventListener("mouseenter", () => setHov(true));
  stage.addEventListener("mouseleave", () => { hovT = setTimeout(() => setHov(false), 250); });


  // modelled block-group response to a policy scenario
  function simRate(c, i) {
    const zr = zrank(c.z), inZone = zr <= [0, 1, 2, 4][sim.z];
    let r = rateOf(c, i) * 0.7;
    if (inZone) r += sim.o ? 0.12 + [0.1, 0.07, 0.03, 0][sim.t] : 0.04;
    if (drvOf(c) === 3) r += (sim.bus / 60) * 0.14;
    return U.clamp(r, 0.03, 0.9);
  }
  let simKey = "", liveAt = -1, lapKey = "";

  return {
    resize: fit,
    draw(t) {
      now = t;
      const raw = api.step, step = raw - 1;
      if (raw !== last) {
        last = raw; t0 = t;
        slots.forEach((s, i) => s.classList.toggle("on", i === raw));
        fit(); S.forEach((s) => { s.v = 0; s.at = t; s.hold = 0; s.sub = 0; s.subAt = t; });
        help.classList.remove("on"); simKey = lapKey = ""; liveAt = -1;
      }
      if (step < 0) {
        slots[0].querySelectorAll(".lrow,.lft").forEach((r, k) => r.classList.toggle("in", t - t0 > 0.15 + k * 0.35));
        return;
      }
      const s = S[step], auto = t > s.hold, age = t - s.at;
      $$(panels[step], ".fi").forEach((f) => f.classList.toggle("cur", +f.dataset.v === s.v && (step !== 0 || +f.dataset.s === s.sub)));

      // ---------- phone: 3 phases × 3 sub-screens ----------
      if (step === 0) {
        if (auto && t - s.subAt > 3.6) {
          if (s.sub < 2) { s.sub++; s.subAt = t; } else go(0, (s.v + 1) % 3);
        }
        $$(ph, ".scr").forEach((x, j) => {
          x.classList.toggle("on", j === s.v);
          if (j !== s.v) return;
          $$(x, ".pseg b").forEach((b, k) => b.classList.toggle("on", k === s.sub));
          $$(x, ".psub").forEach((p, k) => p.classList.toggle("on", k === s.sub));
        });
        $$(ph, ".tb button").forEach((x, j) => x.classList.toggle("on", j === s.v));
        if (auto) help.classList.toggle("on", s.v === 1 && s.sub === 2 && t - s.subAt > 2);
        const sec = Math.max(0, 13330 - Math.floor(t));
        $(ph, ".cd").textContent = `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      }

      // ---------- laptop ----------
      if (step === 1) {
        const dur = [10, 8, 5, 5];
        if (auto && age > dur[s.v]) go(1, (s.v + 1) % 4);
        $$(P1, ".side a").forEach((a, k) => a.classList.toggle("on", k === s.v));
        $$(P1, ".view").forEach((v, k) => v.classList.toggle("on", k === s.v));
        if (s.v === 0 && RSTORMS.length) {
          if (auto) storm = Math.floor(age / 2) % RSTORMS.length;
          $$(P1, ".flt b").forEach((b, k) => b.classList.toggle("on", k === storm));
          const key = "r" + storm;
          if (key !== lapKey) {
            lapKey = key;
            const ev = EV(RSTORMS[storm]);
            paintMap($(P1, ".r0"), ev, (c, i) => ramp(rateOf(c, i)), { track: "#334155" });
            const rs = ev.cbg.map(rateOf), mean = rs.reduce((a, b) => a + b, 0) / rs.length;
            $(P1, ".sn").textContent = `${ev.name} ${ev.year} · ${ev.state}`;
            $(P1, ".sr").textContent = `${Math.round(mean * 100)}%`;
            $(P1, ".sc").textContent = ev.cbg.length.toLocaleString();
            const by = {};
            ev.cbg.forEach((c, i) => { const r = Math.min(zrank(c.z), 4); (by[r] = by[r] || []).push(rs[i]); });
            const lab = ["inner zone (A / Phase I / Coastal)", "zone 2", "zone 3", "zone 4", "outer zones"];
            $(P1, ".zbl").innerHTML = Object.keys(by).sort().map((r) => { const m = by[r].reduce((a, b) => a + b, 0) / by[r].length; return `<div><span>${lab[r]}</span><i style="width:${m * 160}px;background:${ramp(m)}"></i><b>${Math.round(m * 100)}%</b></div>`; }).join("");
          }
        }
        if (s.v === 1 && milton) {
          const cand = milton.cbg.map((c, i) => i).filter((i) => zrank(milton.cbg[i].z) === 0 && i % 7 === 0).filter((_, k) => k % 19 === 3).slice(0, 5);
          const ns = auto ? cand[Math.floor(age / 1.8) % cand.length] : selV;
          const key = "v" + ns;
          if (key !== lapKey) {
            lapKey = key; selV = ns;
            paintMap($(P1, ".r1"), milton, (c, i) => { const st = 1 - rateOf(c, i); return U.rgba(DRV[drvOf(c)][1], 0.15 + st * 0.8); }, { sel: ns });
            const cnt = [0, 0, 0, 0]; milton.cbg.forEach((c) => cnt[drvOf(c)]++);
            $$(P1, ".dlg small").forEach((el, k) => (el.textContent = `${Math.round((cnt[k] / milton.cbg.length) * 100)}%`));
            const c = milton.cbg[ns], d = drvOf(c), st = 1 - rateOf(c, ns);
            $(P1, ".sid").textContent = `Block group ${12071050 + ns} · Zone ${c.z}`;
            $(P1, ".sst").innerHTML = `<b style="color:${DRV[d][1]}">${Math.round(st * 100)}%</b> likely to stay`;
            $(P1, ".sdr").innerHTML = `driven by <b>${DRV[d][0]}</b> · ${DRV[d][2]}; second: ${DRV[(d + 1) % 4][0]}`;
          }
        }
      }

      // ---------- desktop ----------
      if (step === 2) {
        const dur = [6, 12, 6, 8, 7];
        if (auto && age > dur[s.v]) go(2, (s.v + 1) % 5);
        $$(P2, ".otab b").forEach((b, k) => b.classList.toggle("on", k === s.v));
        $$(P2, ".ov").forEach((v, k) => v.classList.toggle("on", k === s.v));

        if (s.v === 0) {
          if (auto) grp = Math.floor(age / 1.5) % 4;
          $$(P2, ".fg b").forEach((b, k) => b.classList.toggle("on", k === grp));
          const G = ["", "Order", "Buses", "Resources"][grp];
          $$(P2, ".fr").forEach((r) => r.classList.toggle("dim", !!G && r.dataset.g !== G));
        }

        if (s.v === 1 && milton) {
          if (auto) {
            // walk through a few policy settings
            const plan = [[0, 1, 1, 0], [1, 2, 1, 0], [1, 1, 2, 20], [1, 1, 2, 45], [1, 0, 3, 45]];
            const p = plan[Math.min(plan.length - 1, Math.floor(age / 2.4))];
            [sim.o, sim.t, sim.z, sim.bus] = p; busIn.value = String(sim.bus);
          }
          Object.entries(segs).forEach(([cls, key]) => $$(P2, `.${cls} b`).forEach((b, k) => b.classList.toggle("on", k === sim[key])));
          $(P2, ".so").parentElement.nextElementSibling.classList.toggle("off", sim.o === 0);
          $(P2, ".sbv").textContent = `${sim.bus} buses`;
          const key = [sim.o, sim.t, sim.z, sim.bus].join();
          if (key !== simKey) {
            simKey = key;
            const rs = milton.cbg.map(simRate);
            paintMap($(P2, ".m1"), milton, (c, i) => ramp(rs[i]), { track: "#334155" });
            const mean = rs.reduce((a, b) => a + b, 0) / rs.length, pop = 1.92e6;
            $(P2, ".pv").textContent = `${Math.round(mean * 100)}%`;
            $(P2, ".pci").textContent = `± ${4 + (sim.t === 3 ? 2 : 0)} pp`;
            $(P2, ".pl").textContent = `${Math.round((mean * pop) / 1000)}k`;
            $(P2, ".ps").textContent = `${Math.round(((1 - mean) * pop * 0.32) / 1000)}k in zones`;
            const w = [0, 0, 0, 0]; milton.cbg.forEach((c, i) => (w[drvOf(c)] += 1 - rs[i]));
            const sm = w.reduce((a, b) => a + b, 0);
            $$(P2, ".odr b").forEach((b, k) => (b.style.width = `${(w[k] / sm) * 120}px`));
          }
        }

        if (s.v === 2) {
          const f = Math.min(1, age / 2.5), tot = SHEL.reduce((a, [, r, k]) => a + r * k, 0);
          $$(P2, ".rsc b").forEach((b) => (b.textContent = Math.round(tot * +b.dataset.k * f).toLocaleString()));
          $$(P2, ".sbar").forEach((b) => b.classList.toggle("in", age > 0.3));
        }

        if (s.v === 3 && milton) {
          const f = Math.min(1, age / 6), q = Math.floor(f * 12);
          if (q !== liveAt) {
            liveAt = q;
            paintMap($(P2, ".m3"), milton, (c, i) => {
              const exp = rateOf(c, i) * f, act = exp * (0.7 + hash(i + 7) * 0.6);
              if (zrank(c.z) > 2) return "rgba(148,163,184,.25)";
              return act < exp * 0.85 ? `rgba(255,69,58,${0.35 + f * 0.5})` : `rgba(48,209,88,${0.25 + f * 0.6})`;
            });
          }
          const pts = [];
          for (let i = 0; i <= 20 * f; i++) { const x = i * 14, y = 85 - (x / 280) ** 1.4 * 62 - Math.sin(i) * 2; pts.push(`${x},${y.toFixed(1)}`); }
          $(P2, ".prog .act").setAttribute("d", pts.length > 1 ? "M" + pts.join("L") : "");
        }

        if (s.v === 4) {
          if (auto) { tgOn.clear(); [0, 1, 2, 4].slice(0, 1 + Math.floor(age / 1.1)).forEach((k) => tgOn.add(k)); chOn.clear(); [0, 1, 2].slice(0, 1 + Math.floor(age / 2)).forEach((k) => chOn.add(k)); }
          tg2.forEach((b, k) => b.classList.toggle("on", tgOn.has(k)));
          ch2.forEach((b, k) => b.classList.toggle("on", chOn.has(k)));
          const base = [21400, 14800, 6200, 1900, 3100, 1200];
          let n = 0; tgOn.forEach((k) => (n += base[k]));
          $(P2, ".ra").textContent = (chOn.has(0) ? n : 0).toLocaleString();
          $(P2, ".rb").textContent = (chOn.has(1) ? Math.round(n * 0.13) : 0).toLocaleString();
          $(P2, ".pnt").classList.toggle("on", auto ? age > 4.5 : true);
          $(P2, ".snd").classList.toggle("sent", auto && age > 4.5);
          $(P2, ".snd").textContent = auto && age > 4.5 ? "Sent ✓" : "Send";
        }
      }
    },
  };
};
