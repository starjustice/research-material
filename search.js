// The quick search box (search overlay). Add to a page:
//   <script src="search-helpers.js"></script><script src="search.js"></script>
// and any element with the attribute data-quick-search opens it. The keys "/" and Ctrl+K (Cmd+K) open it too.
// On a lesson page, call QuickSearch.setCurrent("viewer.html?note=learn/x/y") so the sections of that lesson come first.
// The index (search-index.json) loads the first time the box opens.
(function () {
  "use strict";
  const H = window.SearchHelpers;
  if (!H) return;

  const CSS = `
.qs-overlay{position:fixed;inset:0;z-index:1000;background:rgba(15,20,26,.55);display:none;align-items:flex-start;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px 12px}
.qs-overlay.open{display:flex}
.qs-panel{--qs-bg:#fffdf8;--qs-ink:#1b1b1b;--qs-muted:#5d6670;--qs-line:#e6dfd2;--qs-soft:#f1ead9;--qs-edge:#1b1b1b;--qs-mark:#ffe58a;--qs-accent:#ffd84d;
  width:100%;max-width:680px;margin-top:4vh;background:var(--qs-bg);color:var(--qs-ink);border:2px solid var(--qs-edge);border-radius:14px;box-shadow:5px 5px 0 var(--qs-edge);
  display:flex;flex-direction:column;max-height:calc(100vh - 24px);overflow:hidden;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
@media (prefers-color-scheme:dark){.qs-panel{--qs-bg:#1a222b;--qs-ink:#e8edf3;--qs-muted:#9aa7b4;--qs-line:#2b3643;--qs-soft:#222c37;--qs-edge:#7d8b99;--qs-mark:#6b5a14;--qs-accent:#e8b93a}}
.qs-head{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--qs-line)}
.qs-input{flex:1;min-width:0;font:inherit;font-size:16px;color:var(--qs-ink);background:var(--qs-soft);border:2px solid var(--qs-edge);border-radius:10px;padding:9px 12px}
.qs-input:focus{outline:2px solid var(--qs-accent);outline-offset:1px}
.qs-close{font:inherit;font-weight:700;cursor:pointer;color:var(--qs-ink);background:var(--qs-bg);border:2px solid var(--qs-edge);border-radius:10px;padding:8px 12px;min-height:42px}
.qs-list{overflow:auto;padding:6px;margin:0;list-style:none;-webkit-overflow-scrolling:touch}
.qs-item a{display:block;padding:9px 11px;border-radius:10px;text-decoration:none;color:var(--qs-ink);border:2px solid transparent}
.qs-item a:hover,.qs-item.active a{background:var(--qs-soft);border-color:var(--qs-edge)}
.qs-title{display:flex;gap:8px;align-items:baseline;font-weight:700;overflow-wrap:anywhere}
.qs-tag{flex:none;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;border:1px solid var(--qs-edge);border-radius:6px;padding:0 6px;color:var(--qs-muted)}
.qs-crumb{font-size:.8rem;color:var(--qs-muted);overflow-wrap:anywhere}
.qs-snip{font-size:.85rem;color:var(--qs-muted);overflow-wrap:anywhere;margin-top:2px}
.qs-panel mark{background:var(--qs-mark);color:inherit;border-radius:3px;padding:0 1px}
.qs-note{padding:14px 16px;color:var(--qs-muted);font-size:.92rem}
.qs-foot{padding:7px 12px;border-top:1px solid var(--qs-line);font-size:.75rem;color:var(--qs-muted)}
button.qs-open,a.qs-open{font:inherit;cursor:pointer}
`;

  let overlay, input, list, note, state = { index: null, loading: null, items: [], active: -1, current: "", lastFocus: null };

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function build() {
    if (overlay) return;
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    overlay = el("div", "qs-overlay");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Search");
    const panel = el("div", "qs-panel");
    const head = el("div", "qs-head");
    input = el("input", "qs-input");
    input.type = "search";
    input.placeholder = "Search lessons and sections, e.g. closure, n+1, jwt";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("aria-label", "Search lessons and sections");
    const close = el("button", "qs-close", "Close");
    close.type = "button";
    head.append(input, close);
    list = el("ul", "qs-list");
    list.setAttribute("role", "listbox");
    note = el("div", "qs-note");
    const foot = el("div", "qs-foot", "↑ ↓ to move, Enter to open, Esc to close. Press / on any page to search.");
    panel.append(head, note, list, foot);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    close.addEventListener("click", closeBox);
    overlay.addEventListener("mousedown", e => { if (e.target === overlay) closeBox(); });
    input.addEventListener("input", run);
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { const it = state.items[Math.max(state.active, 0)]; if (it) { e.preventDefault(); go(it); } }
      else if (e.key === "Escape") { e.preventDefault(); closeBox(); }
    });
    list.addEventListener("click", e => {
      const a = e.target.closest("a[data-i]");
      if (!a) return;
      e.preventDefault();
      go(state.items[Number(a.dataset.i)]);
    });
  }

  function loadIndex() {
    if (state.index) return Promise.resolve(state.index);
    if (!state.loading) {
      state.loading = fetch("search-index.json").then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(ix => { state.index = H.prepare(ix); return state.index; })
        .catch(err => { state.loading = null; throw err; });
    }
    return state.loading;
  }

  function openBox(prefill) {
    build();
    state.lastFocus = document.activeElement;
    overlay.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    if (typeof prefill === "string") input.value = prefill;
    input.focus();
    input.select();
    note.textContent = "Loading the search…";
    loadIndex().then(() => run(), () => { note.textContent = "Could not load the search index. Check your connection and try again."; });
  }

  function closeBox() {
    if (!overlay) return;
    overlay.classList.remove("open");
    document.documentElement.style.overflow = "";
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function run() {
    if (!state.index) return;
    const q = input.value.trim();
    list.replaceChildren();
    state.items = [];
    state.active = -1;
    if (!q) {
      const pages = state.index.length, sections = state.index.reduce((n, p) => n + (p.h ? p.h.length : 0), 0);
      note.textContent = "Type to search " + pages + " pages and " + sections + " sections. Try: closure, n+1, jwt refresh, event loop.";
      return;
    }
    const items = H.search(state.index, q, { current: state.current, limit: 14 });
    state.items = items;
    if (!items.length) { note.textContent = "Nothing found for “" + q + "”. Try fewer or shorter words."; return; }
    note.textContent = items.length + (items.length === 1 ? " result" : " results");
    items.forEach((it, i) => {
      const li = el("li", "qs-item");
      li.setAttribute("role", "option");
      const a = el("a");
      a.href = it.href;
      a.dataset.i = String(i);
      const title = el("div", "qs-title");
      const t = el("span");
      t.innerHTML = it.titleHtml;
      title.appendChild(t);
      title.appendChild(el("span", "qs-tag", it.type === "section" ? "section" : "page"));
      a.appendChild(title);
      a.appendChild(el("div", "qs-crumb", it.crumb));
      if (it.snippetHtml) { const s = el("div", "qs-snip"); s.innerHTML = it.snippetHtml; a.appendChild(s); }
      li.appendChild(a);
      list.appendChild(li);
    });
    setActive(0);
  }

  function setActive(i) {
    const rows = list.children;
    if (!rows.length) return;
    state.active = (i + rows.length) % rows.length;
    for (let k = 0; k < rows.length; k++) rows[k].classList.toggle("active", k === state.active);
    rows[state.active].scrollIntoView({ block: "nearest" });
  }
  function move(d) { setActive(state.active + d); }

  // A section of the page you are already reading just scrolls. Anything else opens as a normal link.
  function go(item) {
    if (!item) return;
    closeBox();
    if (item.type === "section" && state.current && item.page === state.current) {
      const target = document.getElementById(item.hash);
      if (target) { history.replaceState(null, "", "#" + item.hash); target.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    }
    location.href = item.href;
  }

  function typing(e) {
    const t = e.target;
    return t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-quick-search]");
    if (b) { e.preventDefault(); openBox(); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !typing(e) && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openBox(); }
    else if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openBox(); }
    else if (e.key === "Escape" && overlay && overlay.classList.contains("open")) closeBox();
  });

  window.QuickSearch = { open: openBox, close: closeBox, setCurrent(addr) { state.current = addr; } };
})();
