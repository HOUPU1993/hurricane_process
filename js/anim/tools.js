// 08 · Three application demos (auto-playing mock-ups, one per bullet).
// 0: public evacuation companion (phone) · 1: professional knowledge platform · 2: manager decision support.
ANIM.tools = (ctx, api) => {
  const stage = api.el.parentElement;
  api.el.style.visibility = "hidden";
  const box = document.createElement("div");
  box.className = "demo";
  stage.append(box);
  const EV = (window.EVENTS?.events || []).map((e) => `${e.year} ${e.name}`);
  const MECH = [["M1", "Experience", C.teal], ["M2", "Property", C.amber], ["M3", "Emotional", C.violet], ["M4", "Risk", C.red], ["M5", "Social", C.blue], ["M6", "Constraints", "#c9ccd2"]];

  // ---------- 0 · public ----------
  const pub = `
  <div class="demo-pane" data-d="0">
    <div class="phone">
      <div class="ph-top"><span>9:41</span><span>Evacuation companion</span><span>●●●</span></div>
      <div class="ph-tabs"><b data-t="0">Before</b><b data-t="1">During</b><b data-t="2">After</b></div>
      <div class="ph-body">
        <div class="ph-page" data-p="0">
          <div class="ph-h">Get ready · Zone A</div>
          <div class="ph-alert amber">Hurricane season · your home is in evacuation zone A</div>
          <div class="ph-check"><i></i>Risk training: what Cat 3 surge means here</div>
          <div class="ph-check"><i></i>Nearest shelter: Riverside High · 4.2 mi · pets OK</div>
          <div class="ph-check"><i></i>Family evacuation plan · 3 of 4 members</div>
          <div class="ph-check"><i></i>Register for evacuation assistance</div>
        </div>
        <div class="ph-page" data-p="1">
          <div class="ph-alert red">Mandatory evacuation · Zone A · leave by 6 PM</div>
          <svg class="ph-map" viewBox="0 0 240 130"><rect width="240" height="130" fill="#0e1013"/>
            <path d="M0 95 C60 90 90 60 140 55 S220 30 240 25" stroke="#2a2e35" stroke-width="10" fill="none"/>
            <path class="route" d="M30 92 C70 86 95 62 140 56 S205 34 222 29" stroke="#3fbf7f" stroke-width="3" fill="none" stroke-dasharray="6 5"/>
            <circle cx="30" cy="92" r="5" fill="#f2b84b"/><text x="38" y="108" fill="#8b919c" font-size="9">home</text>
            <circle cx="222" cy="29" r="5" fill="#3fbf7f"/><text x="170" y="18" fill="#8b919c" font-size="9">shelter · 4.2 mi</text>
            <rect x="120" y="44" width="34" height="8" rx="2" fill="#e5484d" opacity=".8"/><text x="122" y="40" fill="#e5484d" font-size="8">slow</text></svg>
          <div class="ph-row"><span>Traffic on I-75 N</span><b class="red">heavy · +25 min</b></div>
          <div class="ph-card">Carpool match · Maria (0.3 mi) leaves at 4:30 PM · 2 seats</div>
          <div class="ph-btns"><span>Emergency contacts</span><span class="hot">Request help</span></div>
        </div>
        <div class="ph-page" data-p="2">
          <div class="ph-h">Is it safe to go home?</div>
          <div class="ph-row"><span>Flood depth near home</span><b class="amber">0.3 m · receding</b></div>
          <div class="ph-row"><span>Power at your block</span><b class="red">out · est. 2 days</b></div>
          <div class="ph-row"><span>Roof damage (imagery)</span><b>minor</b></div>
          <div class="ph-card">FEMA Individual Assistance · application started<div class="bar"><i style="width:60%"></i></div></div>
        </div>
      </div>
    </div>
    <div class="demo-cap"><b>For the public</b><span>one app across three phases: prepare, evacuate, return</span></div>
  </div>`;

  // ---------- 1 · professionals ----------
  const bars = MECH.map(([c, n, col]) => `<div class="kb-bar"><span>${c} ${n}</span><div><i style="background:${col}"></i></div><em></em></div>`).join("");
  const pro = `
  <div class="demo-pane" data-d="1">
    <div class="win">
      <div class="win-top"><i></i><i></i><i></i><span>Hurricane Evacuation Motivation · Knowledge Platform</span></div>
      <div class="kb">
        <div class="kb-side">
          <div class="kb-lab">Event</div><div class="kb-sel kb-ev"></div>
          <div class="kb-lab">Phase</div><div class="kb-chips"><b>I</b><b>II</b><b>III</b></div>
          <div class="kb-lab">Community</div><div class="kb-chips"><b>coastal</b><b>inland</b><b>mobile home</b></div>
        </div>
        <div class="kb-main">
          <div class="kb-lab">Motivation weight · cross-event</div>
          ${bars}
          <div class="kb-lab" style="margin-top:14px">Behavior vs policy drivers</div>
          <svg class="kb-spark" viewBox="0 0 300 60"></svg>
        </div>
        <div class="kb-ins">
          <div class="kb-lab">Insights</div>
          <div class="ins"><small>Dominant mechanism</small><b class="ins-dom">—</b></div>
          <div class="ins"><small>Potential behavioral risk</small><b class="ins-risk">—</b></div>
          <div class="ins"><small>Community difference</small><b class="ins-comm">—</b></div>
        </div>
      </div>
    </div>
    <div class="demo-cap"><b>For professionals</b><span>cross-event patterns, behavioral differences and links to policy</span></div>
  </div>`;

  // ---------- 2 · managers ----------
  const TBL = [["Who may be vulnerable?", "Who may experience particular evacuation-related risks?"], ["Where are vulnerable communities?", "Where might different behavioral mechanisms be important?"], ["What resources are lacking?", "What types of support or interventions may be needed?"], ["General vulnerability", "Behavior-specific vulnerability"]];
  const mgr = `
  <div class="demo-pane" data-d="2">
    <div class="win">
      <div class="win-top"><i></i><i></i><i></i><span>Behavior-informed Decision Support · County EOC</span></div>
      <div class="dm">
        <table class="dm-t"><thead><tr><th>Traditional assessment</th><th>Behavior-informed assessment</th></tr></thead>
          <tbody>${TBL.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table>
        <div class="dm-low">
          <svg class="dm-map" viewBox="0 0 220 150"></svg>
          <div class="dm-recs">
            <div class="kb-lab">Recommended actions</div>
            <div class="rec" data-r="0"><i style="background:${C.teal}"></i><span><b>Trusted messengers</b> · false-alarm fatigue in tract 12</span></div>
            <div class="rec" data-r="1"><i style="background:${C.violet}"></i><span><b>Pet-friendly shelter</b> · long-tenure retirees stay with pets</span></div>
            <div class="rec" data-r="2"><i style="background:${C.blue}"></i><span><b>Neighborhood carpools</b> · peer evacuation lags inland</span></div>
            <div class="rec" data-r="3"><i style="background:${C.amber}"></i><span><b>Mortgage-relief messaging</b> · property ties delay leaving</span></div>
          </div>
        </div>
      </div>
    </div>
    <div class="demo-cap"><b>For disaster managers</b><span>targeted communication, interventions and resource allocation</span></div>
  </div>`;
  box.innerHTML = pub + pro + mgr + `<div class="demo-note">concept demo · illustrative content</div>`;

  // static SVG pieces
  const map = box.querySelector(".dm-map");
  const R = U.rng(9), cells = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) {
    const m = [0, 2, 4, 1][Math.floor(R() * 4)];
    cells.push({ x, y, m });
    map.insertAdjacentHTML("beforeend", `<rect x="${8 + x * 23}" y="${8 + y * 22}" width="21" height="20" rx="3" fill="${MECH[m][2]}" opacity=".18" data-m="${m}"/>`);
  }
  map.insertAdjacentHTML("beforeend", `<path d="M0 140 C40 120 60 145 110 128 S190 120 220 135" stroke="#5b8def" stroke-width="2" fill="none" opacity=".5"/>`);
  const spark = box.querySelector(".kb-spark");

  let last = -1, t0 = 0;
  const panes = [...box.querySelectorAll(".demo-pane")];
  return {
    draw(t) {
      const step = api.step;
      if (step !== last) { last = step; t0 = t; panes.forEach((p, i) => p.classList.toggle("on", i === step)); }
      const st = t - t0;
      if (step === 0) {
        const tab = Math.floor(st / 4.5) % 3;
        box.querySelectorAll(".ph-tabs b").forEach((b, i) => b.classList.toggle("on", i === tab));
        box.querySelectorAll(".ph-page").forEach((p, i) => p.classList.toggle("on", i === tab));
        const ps = st % 4.5;
        box.querySelectorAll(".ph-page[data-p='0'] .ph-check").forEach((c, i) => c.classList.toggle("done", ps > 0.6 + i * 0.7));
      }
      if (step === 1) {
        const k = Math.floor(st / 3) % Math.max(1, EV.length);
        box.querySelector(".kb-ev").textContent = EV[k] || "—";
        const W = MECH.map((_, j) => 0.2 + 0.7 * Math.abs(Math.sin(k * 1.7 + j * 2.1)));
        box.querySelectorAll(".kb-bar").forEach((b, j) => { b.querySelector("i").style.width = `${W[j] * 100}%`; b.querySelector("em").textContent = W[j].toFixed(2); });
        const top = W.indexOf(Math.max(...W));
        box.querySelector(".ins-dom").textContent = `${MECH[top][0]} ${MECH[top][1]}`;
        box.querySelector(".ins-dom").style.color = MECH[top][2];
        box.querySelector(".ins-risk").textContent = ["late departure after landfall", "staying despite mandatory order", "shadow evacuation from zone C", "return before power restored"][k % 4];
        box.querySelector(".ins-comm").textContent = ["mobile-home parks leave earlier", "long-tenure areas stay longer", "inland tracts follow neighbors", "insured owners leave sooner"][(k + 1) % 4];
        box.querySelectorAll(".kb-chips b").forEach((b, i) => b.classList.toggle("on", (i + k) % 3 === 0));
        const pts = Array.from({ length: 30 }, (_, i) => `${i * 10},${50 - 35 * Math.abs(Math.sin(i * 0.35 + k))}`).join(" ");
        const pts2 = Array.from({ length: 30 }, (_, i) => `${i * 10},${50 - 30 * Math.abs(Math.sin(i * 0.35 + k + 0.6))}`).join(" ");
        spark.innerHTML = `<polyline points="${pts}" fill="none" stroke="${C.amber}" stroke-width="1.6"/><polyline points="${pts2}" fill="none" stroke="#8b919c" stroke-width="1.2" stroke-dasharray="3 3"/><text x="0" y="10" fill="#8b919c" font-size="9">evacuation rate</text><text x="200" y="10" fill="#8b919c" font-size="9">- - order timing</text>`;
      }
      if (step === 2) {
        box.querySelectorAll(".dm-t tbody tr").forEach((r, i) => r.classList.toggle("on", st > 0.4 + i * 0.6));
        const r = Math.floor(Math.max(0, st - 3) / 2.2) % 4, mm = [0, 2, 4, 1][r];
        box.querySelectorAll(".rec").forEach((e, i) => e.classList.toggle("on", st > 3 && i === r));
        map.querySelectorAll("rect").forEach((c) => c.setAttribute("opacity", st > 3 && +c.dataset.m === mm ? ".85" : ".18"));
      }
    },
  };
};
