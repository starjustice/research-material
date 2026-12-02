# System design: what to know first

**Written:** 2026-11-25 · **For:** Software Engineer and Senior Software Engineer interviews

This page is a short map of the 31 system design lessons. It tells you which ones to learn first and gives you the sentence to say out loud. If a lesson feels hard or long, read the line here first, then open the lesson.

**How to read the stars.** This ranking is my judgement of how often interviewers ask each topic, so treat it as a guide, not a rule.

- ★★★ Almost every design round uses this. Learn these first.
- ★★ Often asked, especially for senior roles. Learn these second.
- ★ Asked when the interviewer wants depth. Learn these last.

## The one thing to remember

A design answer is not a perfect drawing. It is: **ask what is needed, do a small estimate, draw the simple version, then say what each choice costs and what would change it.** Never say "the best". Say what you gave up.

## ★★★ Learn these first

| Lesson | Say this in the interview | Common trap |
|---|---|---|
| [01 Interview framework](01-the-interview-framework.md) | Requirements, a small estimate, the simple drawing, then deep dives. Say each step out loud. | Jumping to boxes before you know what is needed. If you freeze, go back one step. |
| [02 Scaling up vs out](02-scaling-up-vs-out.md) | Up is a bigger machine. Out is more machines, and it only works when servers keep no user data in their own memory (stateless). | Moving the data out of the server moves the single point of failure. It does not remove it. |
| [03 Load balancers](03-load-balancers.md) | Users know one address. The balancer picks a server for each request and uses health checks to skip dead ones. Layer 7 is the default for web apps. | A health check has a gap, so retry safe requests on another server. The balancer can fail too. |
| [04 Caching](04-caching.md) | A cache is a fast copy, and a copy can go old. On a write, change the database first, then delete the cache key. Keep a TTL as a limit. | A cache stampede: many misses at once. Let the first miss refill and the others wait. |
| [06 Message queues](06-message-queues.md) | The request adds a job and moves on. A worker does the slow work later. Ack after the work, so a crash means a repeat. | Nobody can promise exactly once. You build "at least once" plus a worker that is safe to repeat. |
| [07 Consistency and CAP](07-consistency-and-cap.md) | Copies make reads faster but a read can be stale. Choose per feature: money is strong, likes are eventual, and a user must see their own change. | CAP only speaks when the network is cut. Read your own writes from the leader for a few seconds. |
| [13 Idempotency and retries](13-idempotency-and-retries.md) | A timeout means "I do not know". So the retry must be safe to repeat. A unique key in the database picks the winner. | Never "check if it exists, then insert". Insert first and let the unique rule refuse the second one. |
| [08 URL shortener](08-design-a-url-shortener.md) | A short code is a key in a table. Reads are about 100 times the writes, so cache. A counter never repeats a code. | 301 vs 302: a 301 is cached by the browser, so you lose click counts and cannot turn links off. |
| [09 Rate limiter](09-design-a-rate-limiter.md) | Token bucket, with the count in one shared Redis, changed in one step (`INCR` or a Lua script). | Never keep the count in each server's memory. Fail open on most routes, closed on login, OTP and money. |
| [12 Online shop checkout](12-design-an-online-shop-checkout.md) | Hold stock in one step, let the payment company say "paid" through a webhook, and run undo steps when something fails. | The success page only reads. The webhook marks the order paid. |
| [15 Choosing tools](15-choosing-tools-and-explaining-why.md) | Say the limits, what you compared, what you picked, what it cost, and what would change your mind. | Never say "the best". A choice with no cost sounds shallow. This is the question behind "why did you choose X?" |

## ★★ Learn these second

| Lesson | Say this in the interview | Common trap |
|---|---|---|
| [05 CDN](05-cdn.md) | Only a miss travels to the origin. Cache what is the same for everyone. Give a long life only to names that change when the content changes. | Private pages must not be cached at the edge. |
| [10 Chat app](10-design-a-chat-app.md) | One open line per phone, plus a map (in Redis) to find it. Save first, then ack, then deliver. Ids only grow, so a phone asks "give me everything after my last id". | Sent means saved on disk, not delivered. |
| [11 Notification system](11-design-a-notification-system.md) | The first service drops an event and moves on. Workers send through providers with retries, an idempotency key, and a separate fast lane for login codes. | A marketing blast must never block a login code. |
| [14 Observability](14-observability.md) | Metrics tell you something is wrong. A trace tells you where. Logs tell you why. | Watch p99, not the average. Alert on what users feel, not on CPU. |
| [16 Latency and estimates](16-latency-numbers-and-estimation.md) | Per day ÷ 100,000 is per second. Times 3 for the peak. Know: memory ns, same data centre 0.5 ms, across the world 150 ms. | An estimate that does not change what you say next wastes time. |
| [17 Proxies and gateways](17-proxies-and-api-gateways.md) | A gateway does the door jobs once: HTTPS, login check, rate limit, routing. Services stay private. | The gateway is one more thing that can fail. Run two copies. Services still check ownership. |
| [18 Object storage](18-object-storage-and-presigned-uploads.md) | The API checks who may upload and signs a link. The bytes go straight to storage. Details go in Postgres. | The server picks the file key. Sign the type and size. |
| [19 Replication and quorums](19-replication-and-quorums.md) | Async can lose the last writes. Sync cannot, but writes wait. R + W > N means readers always meet at least one fresh copy. | A copy is only a safety net for data that has reached it. |
| [21 Streams vs queues](21-streams-vs-queues.md) | A queue hands out jobs and forgets them. A stream keeps the history and each reader keeps its own place. Kafka order is only inside a partition. | More workers than partitions do not help. |
| [22 Search indexes](22-search-indexes.md) | An inverted index maps each word to the documents that hold it. Start with Postgres full text search. | Search is a little behind on purpose. Use a version number to ignore old changes. |
| [23 Timeouts, retries, breakers](23-timeouts-retries-and-circuit-breakers.md) | Every call needs a timeout. Retry at one layer, with backoff and jitter. A circuit breaker fails fast so the other side can recover. | Add up the worst case: timeout × tries must fit what the user will wait. |
| [25 Multi-tenancy](25-multi-tenancy.md) | Shared tables with a tenant id on every query, plus row level security as a safety net. Give a schema or database only to tenants that need a wall. | One missed filter leaks data silently. Limit each tenant, so one noisy customer cannot hurt others. |
| [27 Safe deploys](27-safe-deploys.md) | Limit how many users one bad release can touch, and keep a fast way back. Know rolling, canary, blue green and feature flags. | Old and new code run side by side on the same database, so change columns in steps. |
| [29 Security in a design](29-security-in-a-design.md) | A valid token only says who you are. Also check on every request that this user may touch this object. | Changing the id in the URL is the classic bug. Put the owner in the database query. |
| [31 The frontend design round](31-the-frontend-design-round.md) | Requirements, parts, data, API, then deep dives. Choose rendering per page. Server data in a cache, shareable choices in the URL. | Optimistic updates only for easy, safe actions, never for money. |

## ★ Depth, for senior and staff rounds

| Lesson | The one idea |
|---|---|
| [20 Consistent hashing](20-consistent-hashing.md) | With `mod N`, adding one server moves almost every key. On a ring, only about 1 key in N moves. |
| [24 Consensus and Raft](24-consensus-and-raft.md) | A majority must agree, so two halves of a split network cannot both go ahead. Use 3 or 5 servers, not an even number. |
| [26 SLOs and error budgets](26-slos-and-error-budgets.md) | SLI measures, SLO is the goal, the error budget is what the goal still allows. SLA is a looser contract. Alert on symptoms. |
| [28 Disaster recovery](28-disaster-recovery.md) | RPO is data you can lose. RTO is time you can be down. A replica does not protect you from a mistake. Only a backup does. |
| [30 LLM features](30-llm-features-in-a-system.md) | The model only knows the prompt. Filter by permission before search, show sources, add timeout and fallback, never trust the model's output. |

## The 6 questions most likely to come up

The answer is short and is the one to say out loud first. Open the lesson in brackets when you need the full picture.

| # | Question | Short answer |
|---|---|---|
| 1 | "Walk me through how you approach a design question." (01) | Four steps, said out loud: requirements, a small estimate, the simple drawing, then deep dives on what each choice costs. Do not jump to boxes before you know what is needed. If you freeze, go back one step. Never say "the best". Say what you gave up. |
| 2 | "The API is slow. Bigger server or more servers?" Then load balancer, cache, queue. (02, 03, 04, 06) | A bigger server is simple, but it has a limit and one point of failure. More servers only work when the servers are stateless (they keep no user data in their own memory). Put a load balancer in front: it picks a server per request and skips dead ones. Then cache repeated reads, and move slow work to a queue with a worker. |
| 3 | "What can go wrong with a cache?" (04) | A cache is a fast copy, and a copy can go old (stale data). On a write, change the database first, then delete the cache key, and keep a TTL as a limit. A stampede is many misses at once: let the first miss refill the cache and make the others wait. |
| 4 | "A payment request timed out and the client retried. How do you charge once?" (13) | A timeout means "I do not know", so the retry must be safe to repeat. The client sends an idempotency key, and a unique rule in the database picks the winner. Insert first and let the unique rule refuse the second one. Never "check if it exists, then insert". The payment company confirms with a webhook. |
| 5 | "Design a rate limiter / URL shortener / chat / checkout." (08, 09, 10, 12) | Use the same four steps each time, then the one idea of that design. Rate limiter: token bucket, with the count in one shared Redis, changed in one step. URL shortener: a short code is a key in a table, reads are about 100 times the writes so cache them, and a counter never repeats a code. Chat: one open line per phone plus a map in Redis, save first, then ack, then deliver. Checkout: hold the stock in one step, let the payment company say "paid" through a webhook, and run undo steps on failure. |
| 6 | "Why did you choose this database or tool? What did it cost?" (15) | Say five things: the limits you had, what you compared, what you picked, what it cost, and what would change your mind. Never say "the best". A choice with no cost sounds shallow. |

## More questions to practice

Short questions with a short answer each. Say the answer out loud first, then check it. **Added 2026-12-02**, adapted from a study guide I liked ([source](https://claude.ai/artifact/YLAub8pjgiUqLUDjENoFFx)) and reworded in plain English. They become flashcards on the Cards page.

| # | Question | Short answer |
|---|---|---|
| 1 | "A design question starts. What do you ask first?" (01) | Who uses it and what the main features are. Then the size and goals: how many users, read-heavy or write-heavy, how fast, how reliable. Example: "Is it okay if a new post shows up after a few seconds?" Then say what you will leave out. |
| 2 | "How do you estimate requests per second quickly?" (16) | Users per day × actions per user ÷ 100,000 (a round 86,400). Peak is 2 to 3 times the average. Example: 10 million users × 10 reads = 100 million a day, about 1,000 per second, and 2,000 to 3,000 at peak. Round freely: only the size matters. |
| 3 | "URL shortener: 301 or 302 redirect?" (08) | A 301 is cached by browsers, so repeat clicks skip your servers: less load, but no click counts. A 302 sends every click through you: more load, full analytics. Naming this trade-off is the point of the question. |
| 4 | "The interviewer names a tool you do not know. What do you say?" (15) | Say so, then reason from what it must do. "I have not used Cassandra, but if it is a wide-column store made for writes, it fits this activity log." Reasoning beats name dropping. |
| 5 | "Why should app servers be stateless?" (02, 03) | If a server keeps a user's session in its own memory, that user must come back to that server, and a crash logs them out. Keep state outside (Redis, a database, a signed token). Then the load balancer can send any request anywhere, and you can add or remove servers freely. |
| 6 | "When do you move from a bigger server to more servers?" (02) | Start bigger: it is simple and needs no code change. Go to more servers when you reach the biggest machine, when you need to survive a crash (one machine is a single point of failure), or when you need to follow traffic up and down. App servers scale out easily; databases are harder. |
| 7 | "What if the load balancer itself dies?" (03) | It is a single point of failure, so run two (one active, one waiting, sharing one address) or use a managed cloud load balancer that is already redundant. Ask "what if this box dies?" about every box in the drawing. |
| 8 | "Where do uploaded images go?" (18) | Into object storage (like S3), not the database. Keep only the file key and details in the database, serve files through a CDN, and let the client upload straight to storage with a presigned URL so the bytes skip your servers. |
| 9 | "Why is cache invalidation hard?" (04) | Every copy can go old: a write skips the cache, two updates race, or another region keeps the old value. You trade freshness for speed. Decide per piece of data how old is fine (product text: minutes, stock at checkout: never) and pick the TTL to match. |
| 10 | "After a write, delete the cache key or update it?" (04) | Usually delete. Two updates can reach the cache in the wrong order and leave an old value until the TTL ends. After a delete, the next read loads the current value from the database. |
| 11 | "How do you stop a cache stampede?" (04) | A hot key expires and many requests hit the database at once. Fixes: let one request rebuild the key while the others wait (a lock, or "single flight"), add random jitter to TTLs, and refresh hot keys before they expire. |
| 12 | "What happens if Redis goes down?" (04) | All reads fall through to the database, which may not survive the load. Plan for it: replicate Redis, set timeouts so a slow cache does not slow every request, and make sure the database can handle a short outage (or limit traffic until the cache is back). |
| 13 | "The database is slow. What do you try, in order?" (02, 04, 19) | Measure first. Then fix queries and indexes, then cache hot reads, then add read replicas, then a bigger primary. Shard last, because the extra complexity never goes away. |
| 14 | "A user saves their profile, refreshes and sees the old data. Why?" (19) | Replication lag. The write went to the primary, but the read came from a replica that is still behind. Fix: for a short time after a user writes, read from the primary, or always read that user's own data from the primary. |
| 15 | "How do you pick a shard key?" (20) | It should spread data and traffic evenly (many different values, no giant one) and match the main access pattern, so most queries hit one shard. `user_id` is common. Bad keys: country (one country dominates) and `created_at` (all new writes hit one shard). |
| 16 | "Explain CAP with an example." (07) | Two data centres lose the link between them. A bank should refuse writes it cannot confirm on both sides (consistency over availability). A social feed should keep taking posts and catch up later (availability over consistency). With no failure you get both: CAP is about what you give up during one. |
| 17 | "Why send emails through a queue, not in the request?" (06) | The email service can be slow or down. In the request, the user waits or sees an error for something they do not need to wait for. With a queue, the request returns at once, a worker sends the email, and failures are retried quietly. |
| 18 | "What does idempotent mean? Give an example." (13) | Doing it twice has the same effect as doing it once. `SET status = 'paid'` is idempotent. `balance = balance - 10` is not. Make the second kind safe with a unique id (an idempotency key) and skip ids you already handled. |
| 19 | "At-least-once or exactly-once delivery?" (06, 13) | At-least-once: a message is never lost but may arrive twice. Most queues work this way. Exactly-once across a network is very hard. In practice: at-least-once plus idempotent consumers gives exactly-once results. |
| 20 | "The queue keeps growing because consumers cannot keep up. What now?" (06) | Short term, add workers (if a shared database is not the bottleneck). Then find the real bottleneck, batch the work, and alert on queue length and the age of the oldest message. If you cannot slow the producers, use backpressure or rate limits, and decide what can wait or be dropped. |
| 21 | "How do you use AI tools in your work?" | Plan, hand out, check. "I write a short design and fix the interfaces myself, split the work into small tasks, give the AI each task with context and a clear done list, then read every diff and run the tests. I keep it away from final calls on security and data migrations." Add one real example from your own work. |
| 22 | "How do you know AI-written code is correct?" | Small tasks, so every diff is easy to review. Tests that you wrote or checked, with edge cases. Read every line and doubt anything you could not explain. Run it, check types and lint, and watch for invented functions or packages. |
| 23 | "When would you not trust AI?" | When you cannot judge the result, and in risky areas: login and permissions, encryption, payments, production data migrations, locking and concurrency. It can draft there, but every line needs an expert review and strong tests. |
| 24 | "Why does a plan make AI work better?" | AI fills gaps with guesses. A plan removes the gaps: fixed interfaces, small tasks and a clear "done" rule. Without a plan you get fast code that solves the wrong problem, or code that differs from file to file. |

## If you have limited time

- **1 week:** lessons 01, 02, 03, 04, 06, 07, 13, 15. Then do one design (08 or 09) from a blank page.
- **3 weeks:** all ★★★, then the ★★ designs (10, 11) and 14, 16, 17, 23.
- **Full plan:** follow the [roadmap](system-design-roadmap-beginner-to-senior.md). It has six stages and a 10 week plan.

## Practice

- The lessons have quizzes in `learn/system-design/quiz/`.
- For long answers to rehearse, use [senior system design interview questions](senior-system-design-interview-questions.md).
- For full designs on a blank page, use the two design workbooks listed in the [README](README.md).

## Honest notes

- This page only compresses the lessons' "Remember" lines. If it disagrees with a lesson, the lesson is right.
- The DBO case study has a note about whether Hasura was used. Do not claim it. Say only facts from your own project.
