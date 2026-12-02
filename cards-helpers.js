// Small pure helpers for the flashcards (cards.html) and the Today page (today.html). No DOM here, so node:test can run them (tests/cards-helpers.test.js).
// A card is { id, subject, q, answer, lessons }. cards.json is built from the "questions most likely to come up" tables by scripts/build-cards.js.
// The store keeps one record per card: { box, due, right, wrong, last }. A box is how well you know the card (0 to 4).
// A card you knew moves up one box and comes back after 1, 3, 7 and then 21 days. A card you missed goes back to box 0 and is due at once.
(function () {
  "use strict";
  const STORE_KEY = "ailearner-cards-v1";
  const INTERVAL_DAYS = [0, 1, 3, 7, 21]; // days until the next review, by box
  const LAST_BOX = INTERVAL_DAYS.length - 1;
  const RESULTS = ["missed", "almost", "knew"];
  const DAYS_KEPT = 60;

  // A card keeps its id when the table rows move. Editing the question text starts a new history for it.
  function cardId(text) {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  // Midnight at the start of the local day, as a timestamp. Reviews come back at the start of a day, so a card you
  // reviewed at 9 pm is already due tomorrow morning.
  function dayStart(ts) {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function addDays(ts, n) {
    const d = new Date(ts);
    d.setDate(d.getDate() + n);
    return d.getTime();
  }
  // "2026-12-02" in the local time zone. Used as the key of the study days.
  function dayKey(ts) {
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  const emptyStore = () => ({ v: 1, cards: {}, days: {} });

  function normalizeStore(raw) {
    if (!raw || typeof raw !== "object" || raw.v !== 1 || !raw.cards || typeof raw.cards !== "object") return emptyStore();
    return { v: 1, cards: raw.cards, days: raw.days && typeof raw.days === "object" ? raw.days : {} };
  }

  // The answer to one card: "missed", "almost" or "knew". Returns a new store and leaves the old one alone.
  function grade(store, id, result, now = Date.now()) {
    if (!RESULTS.includes(result)) throw new Error("result must be one of " + RESULTS.join(", "));
    const next = JSON.parse(JSON.stringify(normalizeStore(store)));
    const rec = next.cards[id] || { box: 0, due: 0, right: 0, wrong: 0, last: null };
    if (result === "knew") {
      rec.box = Math.min(rec.box + 1, LAST_BOX);
      rec.right++;
    } else if (result === "missed") {
      rec.box = 0;
      rec.wrong++;
    } else {
      // almost: stay in the same box and come back tomorrow
      rec.wrong++;
    }
    // missed: due again today. almost: tomorrow. knew: after the wait of the new box.
    const wait = result === "missed" ? 0 : result === "almost" ? 1 : INTERVAL_DAYS[rec.box];
    rec.due = addDays(dayStart(now), wait);
    rec.last = result;
    next.cards[id] = rec;

    const key = dayKey(now);
    next.days[key] = (next.days[key] || 0) + 1;
    const keys = Object.keys(next.days).sort();
    for (const old of keys.slice(0, Math.max(0, keys.length - DAYS_KEPT))) delete next.days[old];
    return next;
  }

  // "new" (never answered), "due" (come back now) or "later" (wait for the due day).
  function stateOf(store, id, now = Date.now()) {
    const rec = normalizeStore(store).cards[id];
    if (!rec) return "new";
    return rec.due <= now ? "due" : "later";
  }

  function inSubject(card, subject) {
    return !subject || subject === "all" || card.subject === subject;
  }

  // Cards to repeat now: the least known first, then the ones that have waited longest.
  function dueCards(cards, store, now = Date.now(), subject = "all") {
    const recs = normalizeStore(store).cards;
    return cards
      .filter(c => inSubject(c, subject) && recs[c.id] && recs[c.id].due <= now)
      .sort((a, b) => recs[a.id].box - recs[b.id].box || recs[a.id].due - recs[b.id].due);
  }

  function newCards(cards, store, subject = "all") {
    const recs = normalizeStore(store).cards;
    return cards.filter(c => inSubject(c, subject) && !recs[c.id]);
  }

  // The cards for one sitting. "today": everything due, then up to newLimit new ones. "all": every card, shuffled.
  function buildQueue(cards, store, now, { subject = "all", mode = "today", newLimit = 5, rng = Math.random } = {}) {
    if (mode === "all") {
      const list = cards.filter(c => inSubject(c, subject));
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    return dueCards(cards, store, now, subject).concat(newCards(cards, store, subject).slice(0, newLimit));
  }

  // The numbers for the top of the cards page and the Today page.
  function summary(cards, store, now = Date.now(), subject = "all") {
    const recs = normalizeStore(store).cards;
    const list = cards.filter(c => inSubject(c, subject));
    let due = 0, fresh = 0, learning = 0, strong = 0;
    for (const c of list) {
      const r = recs[c.id];
      if (!r) { fresh++; continue; }
      if (r.due <= now) due++;
      if (r.box >= 3) strong++; else learning++;
    }
    return { total: list.length, due, fresh, learning, strong };
  }

  // The first day after today that has cards coming back, with how many. null when nothing is waiting.
  function nextDueDay(cards, store, now = Date.now()) {
    const recs = normalizeStore(store).cards;
    const counts = {};
    for (const c of cards) {
      const r = recs[c.id];
      if (r && r.due > now) counts[r.due] = (counts[r.due] || 0) + 1;
    }
    const days = Object.keys(counts).map(Number).sort((a, b) => a - b);
    return days.length ? { at: days[0], count: counts[days[0]] } : null;
  }

  // How many cards were answered today, and how many days in a row up to today (or up to yesterday, if you have not started today).
  function studyDays(store, now = Date.now()) {
    const days = normalizeStore(store).days;
    const today = days[dayKey(now)] || 0;
    let streak = 0;
    let at = today ? now : addDays(dayStart(now), -1);
    while (days[dayKey(at)]) { streak++; at = addDays(dayStart(at), -1); }
    return { today, streak };
  }

  // A small, safe subset of Markdown for one cell: `code`, **bold** and [text](link). Everything else is plain text.
  function renderInline(md) {
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const codes = [];
    let s = String(md == null ? "" : md).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, text, url) =>
      /^(https:\/\/|viewer\.html\?|learn\/|my-learning\/)/.test(url) ? '<a href="' + url + '">' + text + "</a>" : text);
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => "<code>" + esc(codes[Number(i)]) + "</code>");
  }

  const api = { STORE_KEY, INTERVAL_DAYS, RESULTS, cardId, dayStart, addDays, dayKey, emptyStore, normalizeStore, grade, stateOf, dueCards, newCards, buildQueue, summary, nextDueDay, studyDays, renderInline };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.CardsHelpers = api;
})();
