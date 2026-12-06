// app.js: home page (search UI). Search logic lives in engine.js.
window.startSearch = function (vehicles) {
  if (!Array.isArray(vehicles) || !vehicles.length) {
    const status = document.querySelector("#data-error");
    if (status) status.hidden = false;
    console.error("Vehicle data is missing. Restore the VEHICLES array in data.js.");
    return;
  }

  const E = window.WWEngine;
  E.buildIndex(vehicles);

  const $ = (s) => document.querySelector(s);
  const PAGE = 24;
  const FILTER_KEYS = ["make", "model", "yFrom", "yTo", "drive", "trans", "hpMin", "hpMax"];
  const FILTER_LABELS = { make: "Make", model: "Model", yFrom: "From", yTo: "To", drive: "Drive", trans: "Trans", hpMin: "Min hp", hpMax: "Max hp" };
  const state = { q: "", sort: "year-desc", shown: PAGE };
  FILTER_KEYS.forEach((k) => (state[k] = ""));

  // ---------- Build the dropdowns from the data ----------
  const uniq = (arr) => [...new Set(arr)];
  const fill = (id, values, label) => {
    const el = $("#" + id);
    el.innerHTML = `<option value="">${label}</option>` + values.map((v) => `<option>${esc(v)}</option>`).join("");
  };
  const makes = uniq(vehicles.map((v) => v.make)).sort();
  const modelsFor = (make) => uniq(vehicles.filter((v) => !make || v.make === make).map((v) => v.model)).sort();
  fill("f-make", makes, "Any make");
  fill("f-model", modelsFor(""), "Any model");
  fill("f-drive", uniq(vehicles.flatMap(v => v.drive)).sort(), "Any drivetrain");
  fill("f-trans", uniq(vehicles.flatMap(v => v.trans)).sort(), "Any transmission");
  const years = vehicles.map((v) => v.year);
  $("#f-yFrom").min = $("#f-yTo").min = Math.min(...years);
  $("#f-yFrom").max = $("#f-yTo").max = Math.max(...years);

  // ---------- Browse by make (shown when nothing is searched) ----------
  function renderMakes() {
    $("#makes").innerHTML = makes.map((mk) => {
      const list = vehicles.filter((v) => v.make === mk);
      const ys = list.map((v) => v.year);
      const models = modelsFor(mk);
      return `<article class="make-card">
        <div class="top">
          <div><h3>${esc(mk)}</h3><small>${models.length} models · ${Math.min(...ys)}–${Math.max(...ys)}</small></div></div>
        <div class="model-chips">${models.map((m) => `<button type="button" data-make="${esc(mk)}" data-model="${esc(m)}">${esc(m)}</button>`).join("")}</div>
      </article>`;
    }).join("");
  }

  // ---------- Read/write state <-> URL + form ----------
  function readUrl() {
    const p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    state.all = p.get("all") === "1";
    state.sort = Object.hasOwn(E.SORTS, p.get("sort")) ? p.get("sort") : "year-desc";
    state.shown = PAGE;
    FILTER_KEYS.forEach((k) => (state[k] = p.get(k) || ""));
    // Earlier snapshots used broad transmission categories. Keep those links usable
    // as text queries while the dropdown now shows exact source transmissions.
    const transmissions = uniq(vehicles.flatMap(v => v.trans));
    if (['Automatic', 'Manual'].includes(state.trans) && !transmissions.includes(state.trans)) {
      state.q = [state.q, 'trans:' + state.trans.toLowerCase()].filter(Boolean).join(' ');
      state.trans = '';
    }
  }
  function writeUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.all) p.set("all", "1");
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
  const isActive = () => state.all || state.q.trim() || hasFilters() || state.sort !== "year-desc";

  // ---------- Render ----------
  function vehicleCard(v) {
    return window.vehicleCard(v);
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

    const list = E.search(vehicles, state.q, state, state.sort);
    $("#count").textContent = `${list.length} ${list.length === 1 ? "configuration" : "configurations"}`;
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
    $("#more").hidden = slice.length >= list.length;
    $("#more button").textContent = `Show ${Math.min(PAGE, list.length - slice.length)} more`;
  }

  function update(resetPage = true) {
    if (resetPage) state.shown = PAGE;
    writeUrl();
    render();
  }

  function focusResults() {
    $("#count").focus({preventScroll:true});
    $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- Events ----------
  $("#search-form").addEventListener("submit", (e) => { e.preventDefault(); state.q = $("#q").value; if (!state.q.trim() && !hasFilters()) state.all = true; update(); focusResults(); });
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
    state.all = false; state.q = ""; FILTER_KEYS.forEach((k) => (state[k] = ""));
    state.sort = "year-desc";
    syncForm(); update(); $("#q").focus();
  }
  $("#clear-all").addEventListener("click", clearAll);
  $("#clear-all-2").addEventListener("click", clearAll);

  $("#active").addEventListener("click", (e) => {
    const k = e.target.dataset.clear;
    if (!FILTER_KEYS.includes(k)) return;
    state[k] = "";
    syncForm(); update(); $("#f-" + k).focus();
  });

  $("#more button").addEventListener("click", () => {
    const previous = state.shown;
    state.shown += PAGE; render();
    $("#vgrid").querySelectorAll('[data-detail]')[previous]?.focus({preventScroll:true});
  });

  // Example chips + browse chips
  document.querySelectorAll("[data-example]").forEach((b) => b.addEventListener("click", () => {
    state.q = b.dataset.example; syncForm(); update(); focusResults();
  }));
  $("#makes").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-model]");
    if (!b) return;
    state.make = b.dataset.make; state.model = b.dataset.model;
    syncForm(); update(); focusResults();
  });

  // ---------- Init ----------
  $("#browse-all").addEventListener("click", () => { state.all = true; update(); focusResults(); });
  window.addEventListener("popstate", () => { readUrl(); syncForm(); if (hasFilters()) { $("#adv").hidden = false; $("#adv-toggle").setAttribute("aria-expanded", "true"); } render(); });
  renderMakes();
  readUrl();
  syncForm();
  if (hasFilters()) { $("#adv").hidden = false; $("#adv-toggle").setAttribute("aria-expanded", "true"); }
  render();
};
