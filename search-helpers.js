// The ranking behind the quick search (search.js). No DOM here, so node:test can run it (tests/search-helpers.test.js).
// The index (search-index.json, built by scripts/build-search-index.js) is a list of pages:
//   { t: title, s: subject, k: kind, u: address, d: one line, h: [ { i: id of the section, x: section title, b: start of the section text } ] }
// A search returns pages and sections (the headings of a lesson), best first. Every word you type must be found.
(function () {
  "use strict";

  const norm = (s) => String(s == null ? "" : s).toLowerCase();

  // The words of a query. Plus signs, hash signs and dots stay inside a word, so "n+1", "c#" and "node.js" work.
  function terms(query) {
    return norm(query).split(/[^a-z0-9+#.À-￿]+/).map(t => t.replace(/^\.+|\.+$/g, "")).filter(Boolean);
  }

  // The forms to look for. "closures" also finds "closure".
  function forms(term) {
    return term.length > 3 && term.endsWith("s") ? [term, term.slice(0, -1)] : [term];
  }

  // Sections every lesson has. They match many searches by accident, so they rank lower.
  const GENERIC = /^(?:\d+\.\s*)?(?:review questions|connected lessons|watch and play|practice|explain it back|go deeper|interview question|why it matters|my explanation|coach feedback|quick summary|words in this lesson)/;

  const isWordChar = (c) => /[a-z0-9]/.test(c || "");

  // How well one word fits one piece of lowercase text: 0 when it is not there.
  function fieldScore(text, term, hit, startBonus) {
    let best = 0;
    for (const f of forms(term)) {
      const at = text.indexOf(f);
      if (at < 0) continue;
      let s = hit;
      if (at === 0 || !isWordChar(text[at - 1])) s += startBonus;
      if (text === f) s += 5;
      best = Math.max(best, s);
    }
    return best;
  }

  // Adds the lowercase copies the search reads, once, after the index is loaded.
  function prepare(index) {
    for (const p of index) {
      if (p._t !== undefined) continue;
      p._t = norm(p.t); p._s = norm(p.s); p._d = norm(p.d);
      for (const h of p.h || []) { h._x = norm(h.x); h._b = norm(h.b); }
    }
    return index;
  }

  const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // The text as safe HTML, with every found word in <mark>.
  function highlight(text, ts) {
    const words = [...new Set(ts.flatMap(forms))].filter(Boolean).sort((a, b) => b.length - a.length);
    if (!words.length) return escapeHtml(text);
    const re = new RegExp("(" + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "ig");
    return String(text).split(re).map((part, i) => (i % 2 ? "<mark>" + escapeHtml(part) + "</mark>" : escapeHtml(part))).join("");
  }

  // A short piece of the text around the first found word.
  function snippet(text, ts, max = 130) {
    const low = norm(text);
    let at = -1;
    for (const t of ts) for (const f of forms(t)) { const i = low.indexOf(f); if (i >= 0 && (at < 0 || i < at)) at = i; }
    if (at < 0) at = 0;
    const start = Math.max(0, at - 35);
    const cut = text.slice(start, start + max).trim();
    return (start > 0 ? "…" : "") + cut + (start + max < text.length ? "…" : "");
  }

  // The best matches for a query. Options: current (the address of the page being read: its sections come first),
  // limit (how many to return), perPage (at most this many sections from one page).
  function search(index, query, { current = "", limit = 12, perPage = 3 } = {}) {
    const ts = terms(query);
    if (!ts.length) return [];
    prepare(index);
    const found = [];
    for (const p of index) {
      // A page matches when every word is in its title, subject, one line, or one of its section titles.
      let pageScore = 0, pageAll = true, titleAll = true;
      for (const t of ts) {
        const inTitle = fieldScore(p._t, t, 10, 4);
        let s = inTitle || fieldScore(p._s, t, 2, 1) || fieldScore(p._d, t, 2, 0);
        if (!inTitle) titleAll = false;
        if (!s) for (const h of p.h || []) { s = fieldScore(h._x, t, 3, 1); if (s) break; }
        if (!s) { pageAll = false; break; }
        pageScore += s;
      }
      if (pageAll) found.push({ type: "page", page: p, score: pageScore + (p.k === "lesson" ? 1 : 0) + (current && p.u === current ? 2 : 0) });
      for (const h of p.h || []) {
        let score = 0, all = true;
        for (const t of ts) {
          const s = fieldScore(h._x, t, 8, 3) || fieldScore(h._b, t, 2, 1) || fieldScore(p._t, t, 3, 1);
          if (!s) { all = false; break; }
          score += s;
        }
        if (all) {
          score += (titleAll ? 5 : 0) + (current && p.u === current ? 6 : 0) - (GENERIC.test(h._x) ? 4 : 0);
          found.push({ type: "section", page: p, heading: h, score });
        }
      }
    }
    found.sort((a, b) => b.score - a.score || (a.page.t < b.page.t ? -1 : a.page.t > b.page.t ? 1 : 0));
    const perPageCount = new Map();
    const out = [];
    for (const f of found) {
      if (f.type === "section") {
        const n = perPageCount.get(f.page.u) || 0;
        if (n >= perPage) continue;
        perPageCount.set(f.page.u, n + 1);
      }
      out.push(f);
      if (out.length >= limit) break;
    }
    return out.map(f => toItem(f, ts));
  }

  // One result as the page draws it.
  function toItem(f, ts) {
    const p = f.page;
    if (f.type === "page") {
      return { type: "page", href: p.u, page: p.u, title: p.t, titleHtml: highlight(p.t, ts), crumb: p.s + (p.k === "tool" ? "" : " · " + p.k), snippetHtml: p.d ? highlight(snippet(p.d, ts), ts) : "", score: f.score };
    }
    const h = f.heading;
    const inBody = ts.some(t => forms(t).some(x => h._b.includes(x)) ) && !ts.every(t => forms(t).some(x => h._x.includes(x)));
    return {
      type: "section", href: p.u + "#" + h.i, page: p.u, hash: h.i, title: h.x, titleHtml: highlight(h.x, ts),
      crumb: p.t + " · " + p.s, snippetHtml: h.b ? highlight(inBody ? snippet(h.b, ts) : h.b.slice(0, 130), ts) : "", score: f.score,
    };
  }

  const api = { terms, forms, fieldScore, prepare, highlight, snippet, search, escapeHtml };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.SearchHelpers = api;
})();
