// ---------------------------------------------------------------
// engine.js: search logic only (no DOM), so it is easy to test.
//
// Query syntax supported in the search bar:
//   toyota camry          -> every word must match something
//   "grand caravan"       -> exact phrase
//   -hybrid               -> exclude a word
//   make:ford             -> field search
//   year:2010-2015  year:>=2018  year:2012  year:2015+
//   hp:>300  hp:200-300
//   engine:v8  fuel:hybrid  drive:awd  trans:manual  trim:limited  body:truck  asp:turbo
// Combine freely:  make:honda year:2015+ -hybrid hp:>180
// ---------------------------------------------------------------
(function (root) {
  const norm = (s) => String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const FIELDS = ["make", "model", "year", "hp", "engine", "fuel", "drive", "trans", "trim", "body", "asp", "cfg"];
  const SYN = { auto: "automatic", stick: "manual", pickup: "truck", van: "minivan", ev: "electric", phev: "plugin", diesel: "diesel", awd: "awd", "4x4": "4wd" };

  function transCat(t) {
    t = t.toLowerCase();
    if (t.includes("manual")) return "Manual";
    if (t.includes("cvt")) return "CVT";
    return "Automatic";
  }

  // Pre-compute normalized strings once per vehicle for fast searching.
  function buildIndex(list) {
    list.forEach((v) => {
      v._n = {
        make: norm(v.make), model: norm(v.model), year: String(v.year), engine: norm(v.engine),
        fuel: norm(v.fuel), asp: norm(v.asp), cfg: norm(v.cfg), body: norm(v.body),
        trims: v.trims.map(norm), trans: v.trans.map(norm), drive: v.drive.map(norm)
      };
      v._all = [v._n.make, v._n.model, v._n.make + v._n.model, v._n.year, v._n.engine, v._n.fuel,
        v._n.asp, v._n.cfg, v._n.body, ...v._n.trims, ...v._n.trans, ...v._n.drive];
      v._cats = v.trans.map(transCat);
    });
    return list;
  }

  function rangeFn(raw) {
    const v = raw.replace(/\s/g, "");
    let m;
    if ((m = v.match(/^(>=|<=|>|<)(\d+(?:\.\d+)?)$/))) {
      const n = +m[2];
      return { ">": (x) => x > n, "<": (x) => x < n, ">=": (x) => x >= n, "<=": (x) => x <= n }[m[1]];
    }
    if ((m = v.match(/^(\d+)\+$/))) { const n = +m[1]; return (x) => x >= n; }
    if ((m = v.match(/^(\d+)-(\d+)$/))) { const a = Math.min(+m[1], +m[2]), b = Math.max(+m[1], +m[2]); return (x) => x >= a && x <= b; }
    if ((m = v.match(/^(\d+)$/))) { const n = +m[1]; return (x) => x === n; }
    return null;
  }

  function parseQuery(q) {
    const terms = [], words = [];
    const re = /(-?)([a-z]+):("[^"]*"|\S+)|(-?)"([^"]*)"|(-?)(\S+)/gi;
    let m;
    while ((m = re.exec(q || ""))) {
      if (m[2] && FIELDS.includes(m[2].toLowerCase())) {
        const val = m[3].replace(/^"|"$/g, "");
        if (val) terms.push({ field: m[2].toLowerCase(), val, neg: m[1] === "-" });
      } else if (m[5] !== undefined) {
        if (m[5].trim()) words.push({ val: norm(m[5]), neg: m[4] === "-" });
      } else {
        let w = m[7], neg = m[6] === "-";
        if (m[2]) { w = m[2] + ":" + m[3]; neg = m[1] === "-"; } // unknown field, treat as plain text
        const n = norm(SYN[w.toLowerCase()] || w);
        if (n) words.push({ val: n, neg });
      }
    }
    return { terms, words };
  }

  function termMatch(v, t) {
    const val = norm(t.val);
    switch (t.field) {
      case "make": case "model": case "engine": case "fuel": case "asp": case "cfg": case "body":
        return v._n[t.field].includes(norm(SYN[t.val.toLowerCase()] || t.val));
      case "drive": return v._n.drive.some((d) => d.includes(val));
      case "trans": return v._n.trans.some((d) => d.includes(norm(SYN[t.val.toLowerCase()] || t.val)));
      case "trim": return v._n.trims.some((d) => d.includes(val));
      case "year": { const f = rangeFn(t.val); return f ? f(v.year) : v._n.year.includes(val); }
      case "hp": { const f = rangeFn(t.val); return f ? f(v.hp) : false; }
    }
    return true;
  }

  function filterMatch(v, f) {
    if (f.make && v.make !== f.make) return false;
    if (f.model && v.model !== f.model) return false;
    if (f.yFrom && v.year < +f.yFrom) return false;
    if (f.yTo && v.year > +f.yTo) return false;
    if (f.cfg && v.cfg !== f.cfg) return false;
    if (f.fuel && v.fuel !== f.fuel) return false;
    if (f.asp && v.asp !== f.asp) return false;
    if (f.drive && !v.drive.includes(f.drive)) return false;
    if (f.trans && !v._cats.includes(f.trans)) return false;
    if (f.hpMin && v.hp < +f.hpMin) return false;
    if (f.hpMax && v.hp > +f.hpMax) return false;
    return true;
  }

  const SORTS = {
    "year-desc": (a, b) => b.year - a.year || a.make.localeCompare(b.make) || a.model.localeCompare(b.model),
    "year-asc": (a, b) => a.year - b.year || a.make.localeCompare(b.make) || a.model.localeCompare(b.model),
    "hp-desc": (a, b) => b.hp - a.hp,
    "hp-asc": (a, b) => a.hp - b.hp,
    "name": (a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model) || b.year - a.year
  };

  function search(list, q, filters, sort) {
    const { terms, words } = parseQuery(q);
    const out = list.filter((v) => {
      if (!filterMatch(v, filters || {})) return false;
      for (const t of terms) if (termMatch(v, t) === t.neg) return false;
      for (const w of words) if (v._all.some((h) => h.includes(w.val)) === w.neg) return false;
      return true;
    });
    return out.sort(SORTS[sort] || SORTS["year-desc"]);
  }

  // Match guide/part entries against the plain-text words of a query.
  // Uses whole-word prefixes so "oil" matches "oil filter" but not "coil".
  function searchGuides(items, q, fieldsFn) {
    const { words } = parseQuery(q);
    const pos = words.filter((w) => !w.neg && w.val.length > 1);
    if (!pos.length) return [];
    return items
      .map((it) => {
        const fields = fieldsFn(it);
        const wordList = fields.join(" ").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        const joined = fields.map(norm).join(" ");
        const score = pos.filter((w) => wordList.some((x) => x.startsWith(w.val)) || (w.val.length > 4 && joined.includes(w.val))).length;
        return { it, score };
      })
      .filter((r) => r.score > 0 && r.score / pos.length >= 0.5)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.it);
  }

  const api = { norm, parseQuery, search, searchGuides, buildIndex, transCat, SORTS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WWEngine = api;
})(typeof window !== "undefined" ? window : globalThis);