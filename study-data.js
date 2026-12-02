// The study route data and the "what is due" rule, shared by study.html and today.html. No DOM here, so node:test can run it (tests/study-data.test.js).
(function () {
  "use strict";
  var DAY = 86400000;

  /* the tracks of the study route */
  var TRACKS = [
   {id:"method", name:"Learn how to learn", color:"--c-method", blurb:"How to study so it sticks: the loop, how to answer theory questions, the weekly plan."},
   {id:"js", name:"JavaScript and frontend", color:"--c-js", blurb:"How JavaScript runs, React, hooks and React Native."},
   {id:"backend", name:"Backend and API", color:"--c-backend", blurb:"Express, GraphQL, Hasura, auth, and how to choose tools."},
   {id:"db", name:"Database, senior level", color:"--c-db", blurb:"Design and why, advanced queries, how Postgres works inside, scaling, and the interview question bank."},
   {id:"sys", name:"System design, beginner to senior", color:"--c-sys", blurb:"The full route in order: networking, building blocks, the design method, 12 workbook designs, distributed systems, architecture, production, frontend design, and the question bank."},
   {id:"adv", name:"Advanced, senior level", color:"--c-adv", blurb:"The network journey from URL to page, Docker and CapRover internals."},
   {id:"other", name:"Other stacks", color:"--c-other", blurb:".NET and Java Spring, explained from what you already know in TypeScript."},
   {id:"practice", name:"Coding practice", color:"--c-practice", blurb:"Patterns first. Twelve problems with tests, then more as you finish them."}
  ];

  var ART = "https://claude.ai/artifact/";
  var ITEMS = [
   {id:"study-method", track:"method", level:"Start", title:"Study method and weekly plan", file:"my-learning/study-method-and-weekly-plan.md",
    desc:"The learning loop, the four-part answer for theory questions, the project story template and the weekly schedule. Read this first."},
   {id:"must-know", track:"method", level:"Start", title:"What is most important to know", file:"learn/must-know-summary.md", kind:"Summary",
    desc:"The top 25 ideas across all subjects, what to learn if you have 2 days, 1 week or 3 weeks, and a link to a ranked summary page for each subject. Read this if the lessons feel too long."},
  
   {id:"how-js-runs", track:"js", level:"Core", title:"How JavaScript runs", url:ART+"YRvQjoaSrvTYpU9CzFYrJu", kind:"Interactive page",
    desc:"Why JavaScript has one thread, how the event loop picks the next job, and what happens when you block it. Step through live demos."},
   {id:"js-cheatsheet", track:"js", level:"Core", title:"JavaScript lessons 01 to 11 and cheat sheet", file:"learn/javascript/README.md", cs:"learn/javascript/javascript-cheatsheet.html",
    desc:"Eleven picture-first lessons from variables to the event loop, plus one cheat sheet with diagrams, predict quizzes and the interview answers to say."},
   {id:"typescript-lessons", track:"js", level:"Core", title:"TypeScript: lessons 01 to 08 and the coding workbook", file:"learn/typescript/README.md",
    desc:"Why types vanish at run time, basic types, type against interface, unions and narrowing, generics, utility types, any, unknown and never, and type guards, plus a 16 task coding workbook. Picture-first lessons with step-by-step pages, exercises checked by the real compiler, and quizzes."},
   {id:"react-guide", track:"js", level:"Core", title:"React and JavaScript frontend guide", file:"learn/react/react-js-frontend-interview-guide.md", cs:"learn/react/react-js-frontend-interview-guide-cheatsheet.html",
    desc:"Rendering, hooks, state, performance and Next.js. The main React interview guide."},
   {id:"react-hooks", track:"js", level:"Core", title:"React hooks and fetching workbook", file:"learn/react/react-hooks-fetching-practice.md",
    desc:"Hands-on exercises. Write the hooks and the fetching code yourself, then compare."},
   {id:"nextjs-server", track:"js", level:"Core", title:"Next.js on the server: lessons 19, 14, 16, 17, 18", file:"learn/react/README.md",
    desc:"How a page request works (shell, streaming, hydration), Server and Client Components, caching with use cache, and Server Actions. Five picture-first lessons starting from how server side and client side work, quizzes and step-by-step pages."},
   {id:"react-native-lessons", track:"js", level:"Core", title:"React Native basics: lessons 01 to 10", file:"learn/react-native/README.md",
    desc:"How React Native works (threads, render, commit, mount), core components and styling, navigation, lists, the old bridge against the new architecture, Hermes, Expo against bare, over the air updates, offline storage and performance. Picture-first lessons with step-by-step pages, exercises and quizzes."},
   {id:"react-native", track:"js", level:"Core", title:"React Native, the difference from React web", file:"learn/react-native/react-native-interview-guide.md", cs:"learn/react-native/react-native-interview-guide-cheatsheet.html",
    desc:"The bridge versus the new architecture, lists, Hermes, Expo versus bare, and updates over the air."},
  
   {id:"api-lessons", track:"backend", level:"Core", title:"Backend and API lessons and cheat sheet", file:"learn/backend-api/README.md", cs:"learn/backend-api/backend-api-cheatsheet.html",
    desc:"Five picture-first lessons: HTTP, REST design, Express middleware, GraphQL schemas/queries/mutations, and resolvers with the N+1 problem. The cheat sheet covers lessons 01 to 03."},
   {id:"express-graphql", track:"backend", level:"Core", title:"Express, GraphQL and Prisma with real auth", file:"learn/backend-api/express-graphql-auth-tutorial.md", cs:"learn/backend-api/express-graphql-auth-tutorial-cheatsheet.html",
    desc:"One small app that teaches register, login, refresh tokens and protected resolvers."},
   {id:"api-auth-sheet", track:"backend", level:"Core", title:"Cheat sheet: API request, JWT, microservices", file:"learn/backend-api/cheatsheet-api-auth-microservice.md",
    desc:"One short page. What happens on a request, how JWT works, and how services talk."},
   {id:"hasura", track:"backend", level:"Core", title:"Hasura: what it is and when to choose it", file:"learn/backend-api/hasura-guide.md", cs:"learn/backend-api/hasura-guide-cheatsheet.html",
    desc:"Tracking tables, permissions, actions, and where Hasura stops being the right tool."},
   {id:"choosing-tools", track:"backend", level:"Senior", title:"Choosing the right tool", file:"learn/system-design/choosing-the-right-tool-frontend-backend-decisions.md",
    desc:"How to explain why you picked one tool over another, for frontend, mobile, backend and architecture."},
  
   {id:"db-design", track:"db", level:"Core", title:"Database design: how to model it, and why", file:"learn/database/database-design-and-why.md", cs:"learn/database/database-design-and-why-cheatsheet.html",
    desc:"The six design steps, normalization in pictures, keys, constraints, the ledger pattern, multi-tenancy, SQL or NoSQL, and changing a schema with zero downtime. Start here."},
   {id:"postgres", track:"db", level:"Core", title:"PostgreSQL queries and indexing", file:"learn/database/postgresql-queries-interview-guide.md", cs:"learn/database/postgresql-queries-interview-guide-cheatsheet.html",
    desc:"Joins, indexes, EXPLAIN, transactions and the advanced questions."},
   {id:"db-workbook", track:"db", level:"Core", title:"Advanced SQL workbook: 19 queries", file:"learn/database/advanced-sql-workbook.md", cs:"learn/database/advanced-sql-workbook-cheatsheet.html", kind:"Workbook",
    desc:"Window functions, gaps and islands, dedupe, pivot, cohorts, recursion, upsert, SKIP LOCKED and keyset. Load the practice database and solve them yourself. Every answer was run on a real Postgres."},
   {id:"db-internals", track:"db", level:"Senior", title:"How Postgres works inside", file:"learn/database/postgres-internals-visual.md", cs:"learn/database/postgres-internals-visual-cheatsheet.html",
    desc:"Pages, the B+tree and why it is shaped that way, MVCC, WAL, the planner, join algorithms and locks. Fixes every gap from your advanced round."},
   {id:"db-scaling", track:"db", level:"Senior", title:"Scaling a database and keeping data correct", file:"learn/database/database-scaling-and-correctness.md", cs:"learn/database/database-scaling-and-correctness-cheatsheet.html",
    desc:"Races and the locking toolbox, the outbox, then the scaling ladder: pooling, cache, replicas, partitioning, sharding, backups and failover."},
   {id:"db-questions", track:"db", level:"Senior", title:"Senior database interview questions", file:"learn/database/senior-database-interview-questions.md", cs:"learn/database/senior-database-interview-questions-cheatsheet.html", kind:"Question bank",
    desc:"47 questions, each answered as problem, how it works, tradeoff, my example, plus the follow-up and the weak answer to avoid. The cheatsheet is a flashcard drill."},
   {id:"adv-database", track:"db", level:"Senior", title:"Advanced round report: database internals", file:"interview/practice-reports/advanced-interview-database-2026-09-18.md", kind:"Session report",
    desc:"Your answers on database internals from 18 September, with the gaps to fix. Re-test after the internals note."},
  
   {id:"sd-roadmap", track:"sys", level:"Start", title:"System design roadmap, beginner to senior", file:"learn/system-design/system-design-roadmap-beginner-to-senior.md", cs:"learn/system-design/system-design-roadmap-beginner-to-senior-cheatsheet.html", kind:"Roadmap",
    desc:"The map for this track: six layers, six stages, the files in order, I can checks per stage, and a 10 week plan. Read this first."},
   {id:"net-design", track:"sys", level:"Core", title:"Networking for system design", file:"learn/networking/networking-for-system-design.md", cs:"learn/networking/networking-for-system-design-cheatsheet.html",
    desc:"Latency numbers, DNS as a design tool, proxies and API gateways, real time options, the cloud network layout, timeouts."},
   {id:"sd-basics", track:"sys", level:"Core", title:"System design basics", file:"learn/system-design/system-design-basics-senior-fullstack-interview.md", cs:"learn/system-design/system-design-cheatsheet.html",
    desc:"How the interview runs, then caching, scaling Postgres, queues and consistency."},
   {id:"load-balancers", track:"sys", level:"Core", title:"Load balancers and microservices for an online shop", file:"learn/system-design/load-balancers-microservices-online-shop.md", cs:"learn/system-design/load-balancers-microservices-online-shop-cheatsheet.html",
    desc:"Health checks, sticky sessions, splitting services, payment webhooks and sagas."},
   {id:"sd-caching", track:"sys", level:"Core", title:"Caching and CDN in depth", file:"learn/system-design/caching-and-cdn-in-depth.md", cs:"learn/system-design/caching-and-cdn-in-depth-cheatsheet.html",
    desc:"HTTP caching, cache aside and friends, invalidation, stampedes and hot keys, CDNs, Next.js and GraphQL caching."},
   {id:"sd-queues", track:"sys", level:"Core", title:"Queues, streams and event-driven design", file:"learn/system-design/queues-streams-and-event-driven-design.md", cs:"learn/system-design/queues-streams-and-event-driven-design-cheatsheet.html",
    desc:"At least once and idempotent workers, dead letter queues, Kafka vs SQS vs BullMQ, sagas, outbox, CQRS and event sourcing."},
   {id:"sd-storage", track:"sys", level:"Core", title:"Data storage choices for system design", file:"learn/system-design/data-storage-choices-for-system-design.md", cs:"learn/system-design/data-storage-choices-for-system-design-cheatsheet.html",
    desc:"Which store for which job, presigned uploads, search, replication and quorums, sharding and consistent hashing, IDs at scale."},
   {id:"sd-walkthrough", track:"sys", level:"Core", title:"System design, step by step", file:"learn/system-design/system-design-step-by-step-walkthrough.md",
    desc:"What to do in each minute of the round, with two designs carried from a blank page to the end."},
   {id:"sd-workbook-1", track:"sys", level:"Core", title:"Design workbook part 1: six classic designs", file:"learn/system-design/design-workbook-part-1-classic-designs.md", cs:"learn/system-design/design-workbook-part-1-classic-designs-cheatsheet.html", kind:"Workbook",
    desc:"Rate limiter, chat, news feed, file upload, autocomplete and video streaming. Draw first, then open the answer."},
   {id:"sd-distributed", track:"sys", level:"Senior", title:"Distributed systems and reliability patterns", file:"learn/system-design/distributed-systems-and-reliability-patterns.md", cs:"learn/system-design/distributed-systems-and-reliability-patterns-cheatsheet.html",
    desc:"CAP and PACELC said correctly, consistency models, retries with jitter, circuit breakers, consensus and Raft, cascading failures."},
   {id:"sd-workbook-2", track:"sys", level:"Senior", title:"Design workbook part 2: designs where correctness matters", file:"learn/system-design/design-workbook-part-2-correctness-designs.md", cs:"learn/system-design/design-workbook-part-2-correctness-designs-cheatsheet.html", kind:"Workbook",
    desc:"Seat booking, wallet ledger, loan workflow, job scheduler, proximity search and a RAG assistant."},
   {id:"sd-architecture", track:"sys", level:"Senior", title:"Architecture patterns in 2026", file:"learn/system-design/architecture-patterns-2026.md", cs:"learn/system-design/architecture-patterns-2026-cheatsheet.html",
    desc:"Modular monolith vs microservices, BFF and federation, serverless and edge, multi-tenancy, LLM features, ADRs."},
   {id:"sd-production", track:"sys", level:"Senior", title:"Production readiness: observability, deploys, security, cost", file:"learn/system-design/production-readiness-observability-security.md", cs:"learn/system-design/production-readiness-observability-security-cheatsheet.html",
    desc:"SLOs, OpenTelemetry, canary deploys and migrations, disaster recovery, OWASP API Top 10, cost."},
   {id:"sd-frontend", track:"sys", level:"Senior", title:"Frontend system design, web and mobile", file:"learn/system-design/frontend-system-design.md", cs:"learn/system-design/frontend-system-design-cheatsheet.html",
    desc:"The frontend round, rendering strategies, the client data layer, offline mobile, design systems, three worked designs."},
   {id:"performance", track:"sys", level:"Senior", title:"Performance: web, mobile and backend", file:"learn/system-design/performance-optimization-web-mobile-backend.md",
    desc:"Where to look first, what to measure, and the usual fixes at each layer."},
   {id:"cloud-models", track:"sys", level:"Core", title:"Cloud models and serverless", file:"learn/devops-cloud/cloud-computing-models-serverless-guide.md", cs:"learn/devops-cloud/cloud-computing-models-serverless-guide-cheatsheet.html",
    desc:"IaaS, PaaS, SaaS and FaaS, and when serverless is the right call."},
   {id:"containers", track:"sys", level:"Core", title:"Containers: Docker, CapRover to Kubernetes", file:"learn/devops-cloud/container-orchestration-guide.md", cs:"learn/devops-cloud/container-orchestration-guide-cheatsheet.html",
    desc:"Kubernetes objects mapped to what you already use, plus the commands to remember."},
   {id:"dbo-case", track:"sys", level:"Senior", title:"DBO B2B platform, told the senior way", file:"interview/my-projects/dbo-b2b-platform-system-design-case-study.md",
    desc:"Your own system as an interview story: architecture, improvements and a real incident."},
   {id:"sd-questions", track:"sys", level:"Senior", title:"System design interview questions, beginner to senior", file:"learn/system-design/senior-system-design-interview-questions.md", cs:"learn/system-design/senior-system-design-interview-questions-cheatsheet.html", kind:"Question bank",
    desc:"The question bank in four parts, with follow-ups and weak answers to avoid. The cheatsheet is a flashcard drill."},
  
   {id:"networking", track:"adv", level:"Senior", title:"What happens when you type a URL", file:"learn/networking/networking-url-to-page-step-by-step.md", cs:"learn/networking/networking-url-to-page-step-by-step-cheatsheet.html",
    desc:"DNS, TCP, TLS, HTTP and the browser, one step at a time."},
   {id:"docker-internals", track:"adv", level:"Senior", title:"Docker and CapRover internals", file:"learn/devops-cloud/docker-caprover-internals.md",
    desc:"How the tools you use every day actually work underneath."},
   {id:"adv-tools", track:"adv", level:"Senior", title:"Advanced round report: Docker and CapRover", file:"interview/practice-reports/advanced-interview-tool-theory-2026-09-18.md", kind:"Session report",
    desc:"Your answers on tool theory, with the gaps to fix."},
  
   {id:"dotnet", track:"other", level:"Reference", title:".NET basics for a TypeScript developer", file:"learn/other-stacks/dotnet-basics-for-typescript-devs.md", cs:"learn/other-stacks/dotnet-basics-for-typescript-devs-cheatsheet.html",
    desc:"C#, ASP.NET Core, EF Core migrations, DI and JWT, explained through code you already know."},
   {id:"java-spring", track:"other", level:"Reference", title:"Java and Spring basics for a TypeScript developer", file:"learn/other-stacks/java-spring-basics-for-typescript-devs.md", cs:"learn/other-stacks/java-spring-basics-for-typescript-devs-cheatsheet.html",
    desc:"Java, Spring Boot, JPA and how each idea maps to Express and Prisma."},
  
   {id:"practice-readme", track:"practice", level:"Core", title:"Problem solving practice: the routine and the roadmap", file:"practice/README.md",
    desc:"The seven step routine for every problem, why Fibonacci comes first, and the pattern roadmap."}
  ];

  /* the steps each topic goes through */
  var STEPS = [
   {k:"p", t:"Looked at the picture", h:"Open the visual cheatsheet first, then read the note."},
   {k:"d", t:"Drew it from memory", h:"Boxes and arrows on paper. No notes open."},
   {k:"e", t:"Explained it out loud", h:"As if to a new junior. Then run /explain-check and fix what it points out."},
   {k:"r1", t:"Redrew it the next day", h:"From memory. If you can, you understood it.", due:1},
   {k:"r3", t:"Review on day 3", h:"Answer the questions without looking.", due:3},
   {k:"r7", t:"Review on day 7", h:"Same again. Draw the diagram.", due:7},
   {k:"r21", t:"Review on day 21", h:"The last one. After this it is long-term memory.", due:21}
  ];

  function stepOn(state, id, k) { return state.loop[id] && state.loop[id][k]; }

  /* Topics that need a review now: explained a while ago and the next step is not ticked yet, plus the ones marked hard. */
  function dueTopics(state, now) {
    var out = [];
    ITEMS.forEach(function (i) {
      if (state.review[i.id]) { out.push({ i: i, why: "You marked it hard to explain" }); return; }
      var e = stepOn(state, i.id, "e"); if (!e) return;
      for (var n = 0; n < STEPS.length; n++) {
        var s = STEPS[n]; if (!s.due || stepOn(state, i.id, s.k)) continue;
        if (now >= e + s.due * DAY) out.push({ i: i, why: s.t.replace("Redrew it the next day", "Redraw it from memory") });
        break;
      }
    });
    return out;
  }

  /* The topic to open next: the first one not done, starting at the one you opened last. null when everything is done. */
  function nextTopic(state) {
    var order = ITEMS, start = 0;
    if (state.last) { var ix = order.map(function (i) { return i.id; }).indexOf(state.last); if (ix >= 0) start = ix; }
    for (var k = 0; k < order.length; k++) { var i = order[(start + k) % order.length]; if (!state.done[i.id]) return i; }
    return null;
  }

  /* The saved study progress, always with all four parts. */
  function normalizeState(raw) {
    var s = raw && typeof raw === "object" ? raw : {};
    return { done: s.done || {}, checks: s.checks || {}, last: s.last || null, loop: s.loop || {}, review: s.review || {} };
  }

  var api = { DAY: DAY, TRACKS: TRACKS, ITEMS: ITEMS, STEPS: STEPS, dueTopics: dueTopics, nextTopic: nextTopic, normalizeState: normalizeState, STORE_KEY: "study-route-progress-v1" };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.StudyData = api;
})();
