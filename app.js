// app.js: home page (search UI). Search logic lives in engine.js.
(function () {
  if (typeof VEHICLES === "undefined" || !Array.isArray(VEHICLES)) {
    const status = document.querySelector("#data-error");
    if (status) status.hidden = false;
    console.error("Vehicle data is missing. Restore the VEHICLES array in data.js.");
    return;
  }

  const E = window.WWEngine;
  E.buildIndex(VEHICLES);

  const $ = (s) => document.querySelector(s);
  const PAGE = 24;
  const FILTER_KEYS = ["make", "model", "yFrom", "yTo", "cfg", "fuel", "asp", "drive", "trans", "hpMin", "hpMax"];
  const FILTER_LABELS = { make: "Make", model: "Model", yFrom: "From", yTo: "To", cfg: "Engine", fuel: "Fuel", asp: "Air", drive: "Drive", trans: "Trans", hpMin: "Min hp", hpMax: "Max hp" };
  const state = { q: "", sort: "year-desc", shown: PAGE };
  FILTER_KEYS.forEach((k) => (state[k] = ""));

  // ---------- Build the dropdowns from the data ----------
  const uniq = (arr) => [...new Set(arr)];
  const fill = (id, values, label) => {
    const el = $("#" + id);
    el.innerHTML = `<option value="">${label}</option>` + values.map((v) => `<option>${esc(v)}</option>`).join("");
  };
  const makes = uniq(VEHICLES.map((v) => v.make)).sort();
  const modelsFor = (make) => uniq(VEHICLES.filter((v) => !make || v.make === make).map((v) => v.model)).sort();
  fill("f-make", makes, "Any make");
  fill("f-model", modelsFor(""), "Any model");
  fill("f-cfg", uniq(VEHICLES.map((v) => v.cfg)).sort().map((c) => c), "Any");
  fill("f-fuel", ["Gas", "Hybrid", "Plug-in Hybrid", "Diesel", "Electric"], "Any");
  fill("f-asp", ["Naturally Aspirated", "Turbo", "Twin-Turbo"], "Any");
  fill("f-drive", ["FWD", "RWD", "AWD", "4WD"], "Any");
  fill("f-trans", ["Automatic", "Manual", "CVT"], "Any");
  const years = VEHICLES.map((v) => v.year);
  $("#f-yFrom").min = $("#f-yTo").min = Math.min(...years);
  $("#f-yFrom").max = $("#f-yTo").max = Math.max(...years);

  // ---------- Browse by make (shown when nothing is searched) ----------
  function renderMakes() {
    $("#makes").innerHTML = makes.map((mk) => {
      const list = VEHICLES.filter((v) => v.make === mk);
      const ys = list.map((v) => v.year);
      const models = modelsFor(mk);
      return `<article class="make-card">
        <div class="top">${phBox(`images/makes/${slug(mk)}.png`, "logo")}
          <div><h3>${esc(mk)}</h3><small>${models.length} models · ${Math.min(...ys)}–${Math.max(...ys)}</small></div></div>
        <div class="model-chips">${models.map((m) => `<button type="button" data-make="${esc(mk)}" data-model="${esc(m)}">${esc(m)}</button>`).join("")}</div>
      </article>`;
    }).join("");
    hydrateImages($("#makes"));
  }

  // ---------- Read/write state <-> URL + form ----------
  function readUrl() {
    const p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    state.sort = p.get("sort") || "year-desc";
    FILTER_KEYS.forEach((k) => (state[k] = p.get(k) || ""));
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.sort !== "year-desc") p.set("sort", state.sort);
    FILTER_KEYS.forEach((k) => state[k] && p.set(k, state[k]));
    const s = p.toString();
    // Some browsers block replaceState on file:// pages, so never let that break the search.
    try { history.replaceState(null, "", s ? "?" + s : location.pathname); } catch (err) { /* ignore */ }
  }
  function syncForm() {
    $("#q").value = state.q;
    $("#sort").value = state.sort;
    fill("f-model", modelsFor(state.make), "Any model");
    FILTER_KEYS.forEach((k) => { const el = $("#f-" + k); if (el) el.value = state[k]; });
  }
  const hasFilters = () => FILTER_KEYS.some((k) => state[k]);
  const isActive = () => state.q.trim() || hasFilters();

  // ---------- Render ----------
  function vehicleCard(v) {
    const turbo = v.asp !== "Naturally Aspirated" && v.asp !== "N/A";
    const manual = `https://www.google.com/search?q=${encodeURIComponent(`${v.year} ${v.make} ${v.model} owner's manual`)}`;
    return `<article class="vcard">
      ${phBox(`images/vehicles/${slug(v.make)}-${slug(v.model)}.jpg`, "thumb")}
      <div class="vbody">
        <h3>${v.year} ${esc(v.make)} ${esc(v.model)}</h3>
        <p class="eng">${esc(v.engine)}</p>
        <div class="pills">
          <span class="pill hp">${v.hp} hp</span>
          <span class="pill">${esc(v.body)}</span>
          ${v.fuel !== "Gas" ? `<span class="pill fuel">${esc(v.fuel)}</span>` : ""}
          ${turbo ? `<span class="pill turbo">${esc(v.asp)}</span>` : ""}
          ${v.drive.map((d) => `<span class="pill">${esc(d)}</span>`).join("")}
        </div>
        ${turbo ? `<p class="turbo-note">Turbo engines usually call for synthetic oil. Confirm in your manual.</p>` : ""}
        <details><summary>Trims &amp; transmissions</summary>
          <p><b>Trims:</b> ${v.trims.map(esc).join(", ")}</p>
          <p><b>Transmissions:</b> ${v.trans.map(esc).join(", ")}</p>
        </details>
        <div class="vlinks"><a href="${manual}" target="_blank" rel="noopener">Owner's manual ↗</a><a href="guides.html#tasks">Maintenance basics →</a></div>
      </div>
    </article>`;
  }

  function activeTags() {
    const tags = [];
    FILTER_KEYS.forEach((k) => state[k] && tags.push(`<span class="tag">${FILTER_LABELS[k]}: ${esc(state[k])}<button type="button" data-clear="${k}" aria-label="Remove ${FILTER_LABELS[k]} filter">×</button></span>`));
    return tags.join("");
  }

  function guideHits() {
    const tasks = E.searchGuides(TASKS, state.q, (t) => [t.title, ...t.keywords]);
    const parts = E.searchGuides(PARTS, state.q, (p) => [p.name, ...p.keywords]);
    const hits = [
      ...tasks.slice(0, 3).map((t) => `<li><a href="guides.html#${t.id}">🛠 ${esc(t.title)}</a></li>`),
      ...parts.slice(0, 3).map((p) => `<li><a href="guides.html#${p.id}">⚙ ${esc(p.name)}</a></li>`)
    ];
    return hits.length ? `<div class="guide-hits"><h3>Matching guides &amp; parts</h3><ul>${hits.join("")}</ul></div>` : "";
  }

  function render() {
    const active = isActive();
    $("#browse").hidden = active;
    $("#results").hidden = !active;
    if (!active) return;

    const list = E.search(VEHICLES, state.q, state, state.sort);
    $("#count").textContent = `${list.length} ${list.length === 1 ? "vehicle" : "vehicles"}`;
    $("#active").innerHTML = activeTags();
    $("#guide-hits").innerHTML = guideHits();

    if (!list.length) {
      const hasGuides = $("#guide-hits").innerHTML.trim() !== "";
      $("#vgrid").innerHTML = hasGuides
        ? `<div class="empty"><h3>No vehicles matched</h3><p class="muted">That looks like a maintenance topic. Try the matching guides above.</p></div>`
        : `<div class="empty"><h3>No vehicles matched</h3><p class="muted">Try fewer words, remove a filter, or check the syntax tips under “Advanced search”.</p></div>`;
      $("#more").hidden = true;
      return;
    }
    const slice = list.slice(0, state.shown);
    $("#vgrid").innerHTML = slice.map(vehicleCard).join("");
    hydrateImages($("#vgrid"));
    $("#more").hidden = slice.length >= list.length;
    $("#more button").textContent = `Show ${Math.min(PAGE, list.length - slice.length)} more`;
  }

  function update(resetPage = true) {
    if (resetPage) state.shown = PAGE;
    writeUrl();
    render();
  }

  // ---------- Events ----------
  $("#search-form").addEventListener("submit", (e) => { e.preventDefault(); state.q = $("#q").value; update(); $("#results").scrollIntoView({ behavior: "smooth", block: "start" }); });
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; update(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; update(); });

  FILTER_KEYS.forEach((k) => {
    $("#f-" + k).addEventListener("input", (e) => {
      state[k] = e.target.value;
      if (k === "make") { state.model = ""; fill("f-model", modelsFor(state.make), "Any model"); }
      update();
    });
  });

  $("#adv-toggle").addEventListener("click", (e) => {
    const panel = $("#adv"), open = panel.hidden;
    panel.hidden = !open;
    e.currentTarget.setAttribute("aria-expanded", open);
  });

  function clearAll() {
    state.q = ""; FILTER_KEYS.forEach((k) => (state[k] = ""));
    syncForm(); update();
  }
  $("#clear-all").addEventListener("click", clearAll);
  $("#clear-all-2").addEventListener("click", clearAll);

  $("#active").addEventListener("click", (e) => {
    const k = e.target.dataset.clear;
    if (!k) return;
    state[k] = "";
    syncForm(); update();
  });

  $("#more button").addEventListener("click", () => { state.shown += PAGE; render(); });

  // Example chips + browse chips
  document.querySelectorAll("[data-example]").forEach((b) => b.addEventListener("click", () => {
    state.q = b.dataset.example; syncForm(); update(); $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  $("#makes").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-model]");
    if (!b) return;
    state.make = b.dataset.make; state.model = b.dataset.model;
    syncForm(); update(); $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // ---------- Init ----------
  renderMakes();
  readUrl();
  syncForm();
  if (hasFilters()) { $("#adv").hidden = false; $("#adv-toggle").setAttribute("aria-expanded", "true"); }
  render();
})();