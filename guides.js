// guides.js: renders maintenance guides, engine parts, and resources.
(function () {
  const $ = (s) => document.querySelector(s);
  const LVL = { 1: "Beginner", 2: "Intermediate" };
  const state = { tab: "tasks", lvl: 0, sys: "All", q: "" };

  const sourcesHtml = (list) =>
    `<div class="sources"><strong>Sources (verify before submitting)</strong>${list.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>`).join("")}</div>`;

  function taskCard(t) {
    return `<article class="gcard" id="${t.id}">
      ${phBox(`images/guides/${t.id}.jpg`)}
      <div class="gbody">
        <h3>${esc(t.title)}</h3>
        <div class="badges"><span class="badge lvl${t.difficulty}">${LVL[t.difficulty]}</span><span class="badge">${esc(t.cat)}</span></div>
        <p>${esc(t.summary)}</p>
        <p class="how-often"><b>How often:</b> ${esc(t.interval)}</p>
        <details><summary>Steps, tools &amp; sources</summary>
          <ol>${t.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
          <div class="toolchips">${t.tools.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
          ${t.note ? `<div class="callout note"><b>Heads up:</b> ${esc(t.note)}</div>` : ""}
          <div class="callout"><b>Safety:</b> ${esc(t.safety)}</div>
          ${sourcesHtml(t.sources)}
        </details>
      </div>
    </article>`;
  }

  function partCard(p) {
    return `<article class="part" id="${p.id}">
      <span class="sys">${esc(p.system)}</span>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.does)}</p>
      <p class="watch"><b>Good to know:</b> ${esc(p.watch)}</p>
      ${p.verify ? `<p class="watch"><i>Draft note: double-check this entry against a source.</i></p>` : ""}
      <details class="sources"><summary style="cursor:pointer;font-weight:700;color:var(--accent-dark)">Sources</summary>${sourcesHtml(p.sources)}</details>
    </article>`;
  }

  const matches = (hay) => !state.q || hay.join(" ").toLowerCase().includes(state.q.toLowerCase());

  function render() {
    // tabs
    document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === state.tab));
    ["tasks", "parts", "resources"].forEach((id) => ($("#" + id).hidden = id !== state.tab));
    $("#local-q").style.display = state.tab === "resources" ? "none" : "";

    const tasks = TASKS.filter((t) => (!state.lvl || t.difficulty === state.lvl) && matches([t.title, t.summary, t.cat, ...t.keywords]));
    $("#task-grid").innerHTML = tasks.map(taskCard).join("");

    const parts = PARTS.filter((p) => (state.sys === "All" || p.system === state.sys) && matches([p.name, p.does, p.system, ...p.keywords]));
    $("#parts-grid").innerHTML = parts.map(partCard).join("");

    const empty = (state.tab === "tasks" && !tasks.length) || (state.tab === "parts" && !parts.length);
    $("#none").hidden = !empty;
    hydrateImages($("#task-grid"));
  }

  // Level filter
  $("#lvl-filter").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.lvl = +b.dataset.lvl;
    document.querySelectorAll("#lvl-filter button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    render();
  });

  // System filter (built from data)
  const systems = ["All", ...new Set(PARTS.map((p) => p.system))];
  $("#sys-filter").innerHTML = systems.map((s, i) => `<button type="button" data-sys="${esc(s)}" aria-pressed="${i === 0}">${esc(s)}</button>`).join("");
  $("#sys-filter").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.sys = b.dataset.sys;
    document.querySelectorAll("#sys-filter button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    render();
  });

  // Resources
  $("#resource-list").innerHTML = RESOURCES.map((g) =>
    `<div class="resource-group"><h3>${esc(g.group)}</h3><ul>${g.items.map((i) => `<li><a href="${i.url}" target="_blank" rel="noopener">${esc(i.label)} ↗</a></li>`).join("")}</ul></div>`
  ).join("");

  // Tabs + search
  document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => {
    state.tab = b.dataset.tab;
    try { history.replaceState(null, "", "#" + state.tab); } catch (err) { /* file:// pages may block this */ }
    render();
  }));
  $("#local-q").addEventListener("input", (e) => { state.q = e.target.value; render(); });

  // Deep links: #tasks / #parts / #resources, or a specific card id like #oil-change
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    if (["tasks", "parts", "resources"].includes(h)) { state.tab = h; render(); window.scrollTo({ top: 0 }); return; }
    const isTask = TASKS.some((t) => t.id === h), isPart = PARTS.some((p) => p.id === h);
    if (!isTask && !isPart) return;
    state.tab = isTask ? "tasks" : "parts"; state.q = ""; state.lvl = 0; state.sys = "All";
    $("#local-q").value = "";
    document.querySelectorAll("#lvl-filter button").forEach((x, i) => x.setAttribute("aria-pressed", i === 0));
    document.querySelectorAll("#sys-filter button").forEach((x, i) => x.setAttribute("aria-pressed", i === 0));
    render();
    const el = document.getElementById(h);
    if (el) {
      const d = el.querySelector("details"); if (d && isTask) d.open = true;
      el.classList.add("flash");
      el.scrollIntoView({ block: "start" });
      setTimeout(() => el.classList.remove("flash"), 2500);
    }
  }
  window.addEventListener("hashchange", route);
  render();
  route();
})();