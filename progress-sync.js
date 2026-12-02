// Moves your progress from one browser to another (today.html). No DOM here, so node:test can run it (tests/progress-sync.test.js).
// Progress lives in four places in the browser: the Study Route steps, the quiz scores, the flashcards and the reviewed marks of the interview refresh page.
// Export puts all four in one JSON file. Import merges that file into what this browser already has. It never throws away
// anything that is only here, so you can import the same file twice, or on two devices in turn, and nothing is lost.
(function () {
  "use strict";
  const APP = "ailearner-progress";
  const VERSION = 1;
  const MAX_ATTEMPTS = 20;
  const DAYS_KEPT = 60;

  const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
  const total = (q) => (q ? (q.right || 0) + (q.wrong || 0) : 0);

  // parts: { study, quiz, cards, refresh }, each one an object read from the browser, or null when this browser has nothing yet.
  function buildFile(parts, now = Date.now()) {
    return { app: APP, version: VERSION, exportedAt: new Date(now).toISOString(), study: parts.study || null, quiz: parts.quiz || null, cards: parts.cards || null, refresh: parts.refresh || null };
  }

  // Reads the text of a file. Returns { ok: true, file } or { ok: false, reason }.
  function parseFile(text) {
    let file;
    try { file = JSON.parse(text); } catch (e) { return { ok: false, reason: "This is not a progress file. It is not valid JSON." }; }
    if (!isObj(file) || file.app !== APP) return { ok: false, reason: "This is not a progress file from this study site." };
    if (file.version !== VERSION) return { ok: false, reason: "This file was made by a newer version of the site. Update the site and try again." };
    for (const k of ["study", "quiz", "cards", "refresh"]) {
      if (file[k] != null && !isObj(file[k])) return { ok: false, reason: "The " + k + " part of the file is damaged." };
    }
    return { ok: true, file };
  }

  const union = (a, b) => Object.assign({}, isObj(b) ? b : {}, isObj(a) ? a : {});

  // Study Route: a topic done or marked hard on either device stays that way. A step keeps the earlier time it was ticked.
  function mergeStudy(a, b) {
    a = isObj(a) ? a : {}; b = isObj(b) ? b : {};
    const loop = {};
    for (const id of new Set([...Object.keys(a.loop || {}), ...Object.keys(b.loop || {})])) {
      const steps = {};
      const from = [(a.loop || {})[id] || {}, (b.loop || {})[id] || {}];
      for (const k of new Set([...Object.keys(from[0]), ...Object.keys(from[1])])) {
        const times = from.map(s => s[k]).filter(t => typeof t === "number");
        steps[k] = times.length ? Math.min(...times) : true;
      }
      loop[id] = steps;
    }
    return { done: union(a.done, b.done), checks: union(a.checks, b.checks), last: a.last || b.last || null, loop, review: union(a.review, b.review) };
  }

  // Quiz scores: attempts are joined by time and de-duplicated. For a question, the record with more answers behind it wins.
  function mergeQuiz(a, b) {
    const out = { v: 1, lessons: {} };
    const la = isObj(a) && isObj(a.lessons) ? a.lessons : {};
    const lb = isObj(b) && isObj(b.lessons) ? b.lessons : {};
    for (const slug of new Set([...Object.keys(la), ...Object.keys(lb)])) {
      const x = la[slug], y = lb[slug];
      if (!x || !y) { out.lessons[slug] = JSON.parse(JSON.stringify(x || y)); continue; }
      const byTime = new Map();
      for (const at of [].concat(x.attempts || [], y.attempts || [])) byTime.set(at.t, at);
      const attempts = [...byTime.values()].sort((p, q) => p.t - q.t).slice(-MAX_ATTEMPTS);
      const questions = {};
      for (const id of new Set([...Object.keys(x.questions || {}), ...Object.keys(y.questions || {})])) {
        const p = (x.questions || {})[id], q = (y.questions || {})[id];
        questions[id] = JSON.parse(JSON.stringify(!p ? q : !q ? p : total(q) > total(p) ? q : p));
      }
      out.lessons[slug] = { title: x.title || y.title, attempts, questions };
    }
    return out;
  }

  // Flashcards: for a card, the record with more answers behind it wins. For a study day, the larger count wins.
  function mergeCards(a, b) {
    const ca = isObj(a) && isObj(a.cards) ? a.cards : {};
    const cb = isObj(b) && isObj(b.cards) ? b.cards : {};
    const cards = {};
    for (const id of new Set([...Object.keys(ca), ...Object.keys(cb)])) {
      const p = ca[id], q = cb[id];
      cards[id] = JSON.parse(JSON.stringify(!p ? q : !q ? p : total(q) > total(p) ? q : p));
    }
    const da = isObj(a) && isObj(a.days) ? a.days : {};
    const db = isObj(b) && isObj(b.days) ? b.days : {};
    const days = {};
    for (const k of new Set([...Object.keys(da), ...Object.keys(db)])) days[k] = Math.max(da[k] || 0, db[k] || 0);
    const keys = Object.keys(days).sort();
    for (const old of keys.slice(0, Math.max(0, keys.length - DAYS_KEPT))) delete days[old];
    return { v: 1, cards, days };
  }

  // Interview refresh page: { topicId: true }. A topic marked reviewed on either device stays reviewed.
  function mergeRefresh(a, b) {
    return union(a, b);
  }

  // local and incoming are { study, quiz, cards, refresh }. A part that the incoming file does not have is left as it is here.
  function merge(local, incoming) {
    const out = {};
    out.study = incoming.study ? mergeStudy(local.study, incoming.study) : local.study || null;
    out.quiz = incoming.quiz ? mergeQuiz(local.quiz, incoming.quiz) : local.quiz || null;
    out.cards = incoming.cards ? mergeCards(local.cards, incoming.cards) : local.cards || null;
    out.refresh = incoming.refresh ? mergeRefresh(local.refresh, incoming.refresh) : local.refresh || null;
    return out;
  }

  // The numbers to show: how much progress there is in each part.
  function describe(parts) {
    const study = isObj(parts.study) ? parts.study : {};
    const quiz = isObj(parts.quiz) && isObj(parts.quiz.lessons) ? parts.quiz.lessons : {};
    const cards = isObj(parts.cards) && isObj(parts.cards.cards) ? parts.cards.cards : {};
    return {
      topicsExplained: Object.keys(study.done || {}).length,
      quizLessons: Object.keys(quiz).filter(s => (quiz[s].attempts || []).length).length,
      cardsAnswered: Object.keys(cards).length,
    };
  }

  const api = { APP, VERSION, buildFile, parseFile, merge, mergeStudy, mergeQuiz, mergeCards, mergeRefresh, describe };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.ProgressSync = api;
})();
