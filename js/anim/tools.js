// 08 · Three phone apps, one per audience. The phone for the active bullet is in front and plays itself;
// tabs and buttons can also be tapped.
ANIM.tools = (ctx, api) => {
  const stage = api.el.parentElement;
  api.el.style.visibility = "hidden";
  const EV = (window.EVENTS?.events || []).slice().reverse();
  const MECH = [["M1", "Experience", C.teal], ["M2", "Property", C.amber], ["M3", "Emotional", C.violet], ["M4", "Risk", C.red], ["M5", "Social", C.blue], ["M6", "Constraints", "#c9ccd2"]];
  const ico = {
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>',
    car: '<path d="M5 16h14l-1.5-6h-11L5 16zM7 16v2M17 16v2M4 13h16"/>',
    home: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
    layers: '<path d="M12 4l8 4-8 4-8-4 8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    map: '<path d="M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>',
  };
  const I = (k) => `<svg viewBox="0 0 24 24" class="ic">${ico[k]}</svg>`;
  const status = (tint) => `<div class="sb"><b>9:41</b><span class="isl"></span><span class="sbr"><i></i><i></i><i></i><em style="background:${tint}"></em></span></div>`;
  const tabs = (items) => `<div class="tb">${items.map(([k, l], i) => `<button data-tab="${i}">${I(k)}<span>${l}</span></button>`).join("")}</div>`;

  // ---------------- App 1 · public ----------------
  const app1 = `
  <div class="app a1" style="--acc:#ff9f0a">
    ${status("#ff9f0a")}
    <div class="scr" data-s="0">
      <div class="hd"><small>1420 Gulf Dr · Fort Myers Beach</small><h4>Prepare</h4></div>
      <div class="zone"><b>Zone A</b><span>first to evacuate · surge risk up to 12 ft</span></div>
      <div class="cardx ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="rbg"/><circle cx="22" cy="22" r="18" class="rfg" style="stroke-dasharray:85 113"/></svg>
        <div><b>Household readiness 75%</b><span>3 of 4 steps done</span></div></div>
      <div class="lst">
        <div class="it ok"><i></i><span>Family evacuation plan<em>3 people · meet at Riverside High</em></span></div>
        <div class="it ok"><i></i><span>Shelter chosen<em>Riverside High · pets allowed · 4.2 mi</em></span></div>
        <div class="it ok"><i></i><span>Go-bag checklist<em>meds, documents, chargers</em></span></div>
        <div class="it"><i></i><span>Assistance signup<em>Abuela needs transport</em></span><b class="go">Register</b></div>
      </div>
      <div class="vid"><div class="th">▶</div><span><b>What 12 ft of surge means for your street</b><em>Risk training · 2 min</em></span></div>
    </div>
    <div class="scr" data-s="1">
      <div class="alrt"><b>Mandatory evacuation · Zone A</b><span>Lee County EOC · leave by 6:00 PM</span><em class="cd">3:42:10</em></div>
      <svg class="mp" viewBox="0 0 300 170"><rect width="300" height="170" fill="#e9edf2"/>
        <path d="M0 125 Q80 120 120 90 T300 40" stroke="#fff" stroke-width="12" fill="none"/>
        <path d="M0 125 Q80 120 120 90 T300 40" stroke="#d3d9e0" stroke-width="1" fill="none"/>
        <path d="M0 0 L60 0 L40 170 L0 170 Z" fill="#bcd6f0"/>
        <path class="rt" d="M58 128 Q100 118 128 88 T262 46" stroke="#0a84ff" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M150 74 L175 64" stroke="#ff453a" stroke-width="5" stroke-linecap="round"/>
        <circle cx="58" cy="128" r="6" fill="#fff" stroke="#0a84ff" stroke-width="3"/>
        <g transform="translate(262 46)"><circle r="9" fill="#30d158"/><path d="M-4 0h8M0 -4v8" stroke="#fff" stroke-width="2"/></g>
        <g transform="translate(220 120)"><circle r="7" fill="#8e8e93"/></g><text x="230" y="124" font-size="9" fill="#6c6c70">full</text></svg>
      <div class="sheet0">
        <div class="row2"><span><b>Riverside High Shelter</b><em>pets allowed · 42% full</em></span><strong>38<small>min</small></strong></div>
        <div class="tr"><span>via SR-31 N</span><span class="warn">heavy traffic on I-75 · +25 min</span></div>
        <div class="pool">${I("car")}<span><b>2 neighbors leaving at 4:30 PM</b><em>Carlos · 0.3 mi · 2 seats</em></span><b class="go">Join</b></div>
        <div class="btn2"><button class="sec">I've left</button><button class="pri help">I need help</button></div>
      </div>
      <div class="modal2"><div class="grab"></div><b>What do you need?</b>
        <div class="opt">${I("car")}<span>Transportation</span></div><div class="opt">${I("shield")}<span>Medical assistance</span></div>
        <div class="opt">${I("home")}<span>Help with pets</span></div><div class="opt">${I("bolt")}<span>Call emergency contacts</span></div></div>
    </div>
    <div class="scr" data-s="2">
      <div class="hd"><small>Updated 8 min ago</small><h4>Is it safe to return?</h4></div>
      <div class="safe"><b>Not yet</b><span>Power and roads expected Saturday</span></div>
      <div class="lst">
        <div class="it st"><i style="background:#ff9f0a"></i><span>Flooding near home<em>0.3 m · receding</em></span></div>
        <div class="it st"><i style="background:#ff453a"></i><span>Power at your block<em>out · est. restore Sat 2 PM</em></span></div>
        <div class="it st"><i style="background:#30d158"></i><span>Route home<em>Estero Blvd open from noon</em></span></div>
      </div>
      <div class="dmg"><div class="sat"></div><span><b>Remote home check</b><em>satellite · roof: minor damage</em></span></div>
      <div class="fema"><b>FEMA Individual Assistance</b><div class="stp"><i class="d"></i><i class="d"></i><i></i><i></i></div><em>Step 2 of 4 · upload photos</em></div>
    </div>
    ${tabs([["shield", "Prepare"], ["car", "Evacuate"], ["home", "Return"]])}
  </div>`;

  // ---------------- App 2 · professionals ----------------
  const chips = EV.slice(0, 6).map((e, i) => `<b data-e="${i}">${e.name} ${String(e.year).slice(2)}</b>`).join("");
  const bars = MECH.map(([c, n, col]) => `<div class="mb"><span><i style="background:${col}"></i>${c} ${n}</span><div><em style="background:${col}"></em></div><strong></strong></div>`).join("");
  const app2 = `
  <div class="app a2" style="--acc:#5e5ce6">
    ${status("#5e5ce6")}
    <div class="scr" data-s="0">
      <div class="hd"><small>Motivation Atlas</small><h4>Explore</h4></div>
      <div class="srch">${I("search")}<span>Search hurricanes, places, mechanisms</span></div>
      <div class="chp">${chips}</div>
      <div class="cardx"><div class="ch"><b class="evn"></b><span class="evs"></span></div>
        <div class="seg"><b class="on">Phase I</b><b>Phase II</b><b>Phase III</b></div>
        ${bars}</div>
    </div>
    <div class="scr" data-s="1">
      <div class="hd"><small>Motivation Atlas</small><h4>Compare</h4></div>
      <div class="cmp"><span><i style="background:#ff9f0a"></i>Ian 2022 · FL</span><span><i style="background:#64d2ff"></i>Ida 2021 · LA</span></div>
      <div class="cardx dots">${MECH.map(([c, n]) => `<div class="dr"><span>${c} ${n}</span><div class="ln"><i class="d1"></i><i class="d2"></i></div></div>`).join("")}
        <div class="ax"><span>weaker</span><span>stronger</span></div></div>
      <div class="cardx note"><b>Stable across storms</b><span>M2 property ties and M5 peer evacuation point the same way in both events</span></div>
    </div>
    <div class="scr" data-s="2">
      <div class="hd"><small>Motivation Atlas</small><h4>Insights</h4></div>
      <div class="ins2" style="--c:#0a84ff"><small>Dominant mechanism · Phase III</small><b>Peer evacuation drives late departures</b><em>11 of 17 hurricanes</em></div>
      <div class="ins2" style="--c:#ff453a"><small>Behavioral risk</small><b>Long-tenure tracts stay despite mandatory orders</b><em>coastal FL · LA</em></div>
      <div class="ins2" style="--c:#ff9f0a"><small>Policy link</small><b>Orders issued under 36 h before landfall</b><em>more shadow evacuation from zone C</em></div>
      <div class="ins2" style="--c:#bf5af2"><small>Community difference</small><b>Mobile-home parks leave 1 day earlier</b><em>across 5 states</em></div>
    </div>
    ${tabs([["search", "Explore"], ["layers", "Compare"], ["bulb", "Insights"]])}
  </div>`;

  // ---------------- App 3 · disaster managers ----------------
  const ROWS = [["Who may be vulnerable?", "Who may experience particular evacuation-related risks?"], ["Where are vulnerable communities?", "Where might different behavioral mechanisms be important?"], ["What resources are lacking?", "What types of support or interventions may be needed?"], ["General vulnerability", "Behavior-specific vulnerability"]];
  const R = U.rng(5), TR = [];
  let grid = "";
  for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) {
    if ((x + y * 3) % 11 === 0) continue;
    const m = [0, 2, 4, 1, 4, 0][Math.floor(R() * 6)];
    TR.push(m);
    grid += `<rect x="${6 + x * 36}" y="${6 + y * 24}" width="34" height="22" rx="4" fill="${MECH[m][2]}" data-m="${m}"/>`;
  }
  const app3 = `
  <div class="app a3" style="--acc:#30d158">
    ${status("#30d158")}
    <div class="scr" data-s="0">
      <div class="hd"><small>Lee County EOC · Hurricane Milton</small><h4>Assess</h4></div>
      <div class="seg big"><b data-v="0">Traditional</b><b data-v="1">Behavior-informed</b></div>
      <div class="qa">${ROWS.map(([a, b]) => `<div class="q"><span class="qt">${a}</span><span class="qb">${b}</span></div>`).join("")}</div>
    </div>
    <div class="scr" data-s="1">
      <div class="hd"><small>Dominant mechanism by tract</small><h4>Map</h4></div>
      <svg class="tmap" viewBox="0 0 300 180">${grid}</svg>
      <div class="lg3">${[0, 1, 2, 4].map((m) => `<span><i style="background:${MECH[m][2]}"></i>${MECH[m][1]}</span>`).join("")}</div>
      <div class="tsheet"><div class="grab"></div><small>Tract 12071-0503 · 1,240 households</small><b>False-alarm fatigue</b><em>Experienced two orders with little impact since 2020</em><div class="sug">Suggested · trusted-messenger outreach</div></div>
    </div>
    <div class="scr" data-s="2">
      <div class="hd"><small>Ranked by expected households moved</small><h4>Act</h4></div>
      <div class="act" style="--c:#64d2ff"><span><b>Trusted-messenger outreach</b><em>12 tracts · false-alarm fatigue</em></span><strong>+1,900</strong></div>
      <div class="act" style="--c:#bf5af2"><span><b>Open 2 pet-friendly shelters</b><em>long-tenure retirees with pets</em></span><strong>+1,300</strong></div>
      <div class="act" style="--c:#0a84ff"><span><b>Neighborhood carpool push</b><em>inland tracts follow neighbors</em></span><strong>+900</strong></div>
      <div class="cardx alloc"><b>Buses</b><div class="sl"><i></i></div><div class="tr"><span>Zone A</span><span class="bn">18 of 30</span></div></div>
      <button class="pri wide">Send targeted alerts</button>
    </div>
    ${tabs([["list", "Assess"], ["map", "Map"], ["bolt", "Act"]])}
  </div>`;

  const box = document.createElement("div");
  box.className = "phones";
  box.innerHTML = [app1, app2, app3].map((a, i) => `<div class="pf" data-i="${i}"><div class="dev">${a}</div></div>`).join("");
  stage.append(box);

  // ---------------- state & interaction ----------------
  const apps = [...box.querySelectorAll(".app")];
  const st = apps.map(() => ({ tab: 0, at: 0, hold: 0 }));
  const setTab = (i, k, t) => {
    st[i].tab = k; st[i].at = t;
    apps[i].querySelectorAll(".scr").forEach((s, j) => s.classList.toggle("on", j === k));
    apps[i].querySelectorAll(".tb button").forEach((b, j) => b.classList.toggle("on", j === k));
  };
  let now = 0;
  apps.forEach((a, i) => {
    a.querySelectorAll(".tb button").forEach((b, k) => b.addEventListener("click", () => { st[i].hold = now + 10; setTab(i, k, now); }));
    setTab(i, 0, 0);
  });
  const help = apps[0].querySelector(".modal2");
  apps[0].querySelector(".help").addEventListener("click", () => { st[0].hold = now + 10; help.classList.toggle("on"); });
  help.addEventListener("click", () => help.classList.remove("on"));
  apps[1].querySelectorAll(".chp b").forEach((b, k) => b.addEventListener("click", () => { st[1].hold = now + 10; ev = k; }));
  apps[1].querySelectorAll(".seg b").forEach((b, k) => b.addEventListener("click", () => { st[1].hold = now + 10; ph = k; }));
  apps[2].querySelectorAll(".seg b").forEach((b, k) => b.addEventListener("click", () => { st[2].hold = now + 10; view = k; }));
  let ev = 0, ph = 0, view = 0, last = -1;

  return {
    draw(t) {
      now = t;
      const step = api.step;
      if (step !== last) { last = step; box.querySelectorAll(".pf").forEach((p, i) => p.dataset.pos = String(i - step)); setTab(step, 0, t); }
      const i = step, s = st[i], age = t - s.at;
      if (t > s.hold && age > 5.5) setTab(i, (s.tab + 1) % 3, t);
      const a = t - st[i].at;
      // app 1 · countdown, help sheet auto-opens on the Evacuate tab
      const sec = Math.max(0, 13330 - Math.floor(t));
      apps[0].querySelector(".cd").textContent = `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      if (i === 0 && t > s.hold) help.classList.toggle("on", s.tab === 1 && a > 2.8);
      // app 2 · event + phase drive the bars
      if (t > st[1].hold) { ev = Math.floor(t / 2.5) % 6; ph = Math.floor(t / 5) % 3; }
      const e = EV[ev];
      if (e) {
        apps[1].querySelector(".evn").textContent = `Hurricane ${e.name} · ${e.year}`;
        apps[1].querySelector(".evs").textContent = `${e.state} · Cat ${e.cat} · ${e.cbg.length.toLocaleString()} block groups`;
      }
      apps[1].querySelectorAll(".chp b").forEach((b, k) => b.classList.toggle("on", k === ev));
      apps[1].querySelectorAll(".seg b").forEach((b, k) => b.classList.toggle("on", k === ph));
      apps[1].querySelectorAll(".mb").forEach((b, j) => {
        const v = 0.15 + 0.8 * Math.abs(Math.sin(ev * 1.3 + j * 2.1 + ph * 0.9));
        b.querySelector("em").style.width = `${v * 100}%`; b.querySelector("strong").textContent = v.toFixed(2);
      });
      apps[1].querySelectorAll(".dr").forEach((d, j) => {
        d.querySelector(".d1").style.left = `${15 + 70 * Math.abs(Math.sin(j * 1.9 + 0.4))}%`;
        d.querySelector(".d2").style.left = `${15 + 70 * Math.abs(Math.sin(j * 1.9 + (j === 1 || j === 4 ? 0.5 : 1.6)))}%`;
      });
      // app 3 · traditional → behavior-informed flip; map tract highlight
      if (t > st[2].hold) view = st[2].tab === 0 && a > 2.5 ? 1 : 0;
      apps[2].querySelectorAll(".seg b").forEach((b, k) => b.classList.toggle("on", k === view));
      apps[2].querySelector(".qa").classList.toggle("bi", view === 1);
      const hm = [0, 2, 4, 1][Math.floor(t / 2) % 4];
      apps[2].querySelectorAll(".tmap rect").forEach((r) => r.setAttribute("opacity", +r.dataset.m === hm ? "0.95" : "0.25"));
      apps[2].querySelector(".sl i").style.width = `${40 + 20 * Math.sin(t * 0.8)}%`;
    },
  };
};
