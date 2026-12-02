# Database: what to know first

**Written:** 2026-11-25 · **For:** Software Engineer and Senior Software Engineer interviews · **Stack:** PostgreSQL, Prisma, Hasura

This page is a short map of the 27 database lessons. It tells you which ones to read first, and gives you the answer to say out loud. If a lesson feels hard, read the line here first, then open the lesson.

**How to read the stars.** This ranking is my judgement of how often interviewers ask each topic, so treat it as a guide, not a rule.

- ★★★ Almost every interview asks this. Learn these first.
- ★★ Often asked in senior rounds. Learn these second.
- ★ Asked when the interviewer wants depth. Learn these last.

## ★★★ Learn these first

| Lesson | Say this in the interview | Common trap |
|---|---|---|
| [01 SQL order](01-sql-basics-and-query-order.md) | A query runs in this order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. A step can only use what the steps before it made. | An alias works in ORDER BY but not in WHERE. `NULL` needs `IS NULL`, not `= NULL`. |
| [02 Joins](02-joins.md) | INNER keeps only matching pairs. LEFT keeps every left row, and the empty right side is NULL. | `LEFT JOIN ... WHERE right.status = 'X'` quietly turns into an INNER JOIN. Put the test in `ON`. |
| [03 Grouping](03-grouping-and-aggregation.md) | WHERE removes rows before grouping. HAVING removes groups after the totals. | Joining two "many" tables multiplies rows, so totals come out too big. |
| [06 Keys](06-keys-and-relationships.md) | A primary key names one row. A foreign key must point to a real row. Many to many needs a middle table. | Say what happens on delete: refuse (default), CASCADE, or SET NULL. |
| [07 Normalization](07-normalization.md) | One fact, one place. Copy data only on purpose, and decide who keeps the copy right. | Do not just say "1NF, 2NF, 3NF". Give the problem: a fact saved twice will one day disagree with itself. |
| [09 Indexes](09-indexes-and-b-trees.md) | An index is a sorted list of one column with the address of each row. It turns "read the whole table" into "read a few pages". | It also helps ORDER BY and ranges, not only `=`. And it is not free. |
| [10 Composite indexes](10-composite-partial-and-covering-indexes.md) | Put `=` columns first, then the sort or range column. An index on (a, b) helps a query on `a`, not a query on only `b`. | Two single indexes are not the same as one composite index. |
| [11 EXPLAIN](11-reading-explain.md) | Read the plan from the inside out. Find the node that throws away many rows or takes most of the time. Fix that, then measure again. | Compare "guessed rows" with "actual rows". A big gap means old stats, so run `ANALYZE`. |
| [12 N+1](12-n-plus-1-queries-and-orms.md) | Count the trips to the database, not the speed of one query. Fix: one query for the list, one for all children, then group in code (DataLoader). | Make the DataLoader once per request. A shared one can leak data between users. |
| [13 ACID](13-transactions-and-acid.md) | A transaction makes several writes into one: all happen or none. Say each letter with one example. | A transaction does not fix a race by itself. That is lesson 14. |
| [14 Isolation](14-isolation-levels.md) | Postgres default is READ COMMITTED. A lost update is read, compute in code, write back. Fix it with `UPDATE ... SET n = n + 1` or a lock. | Write skew only stops with SERIALIZABLE. Be ready to retry. |
| [17 Pagination](17-pagination.md) | OFFSET reads and throws away every skipped row, so it gets slower on later pages. Use keyset ("after this row") for big feeds. | The sort must be unique. Add the primary key last. |

## ★★ Learn these second

| Lesson | Say this in the interview | Common trap |
|---|---|---|
| [04 Subqueries](04-subqueries-ctes-and-exists.md) | "Has one" is EXISTS. "Has none" is NOT EXISTS. | `NOT IN` returns nothing if the list holds a NULL. Use NOT EXISTS. |
| [05 Window functions](05-window-functions.md) | GROUP BY squashes rows. A window function keeps every row and adds a column. Use it for top N per group and running totals. | ROW_NUMBER never repeats. RANK repeats and skips. DENSE_RANK repeats and does not skip. |
| [08 Constraints](08-constraints-and-data-types.md) | Your app has bugs, so Postgres should refuse bad data itself. | Money goes in integer cents or `numeric`, never `float`. Use `timestamptz`. |
| [15 Locks](15-locks-and-deadlocks.md) | A deadlock is a circle of waiting. Lock rows in one fixed order and keep transactions short. Postgres cancels one, so your code must retry. | Know `FOR UPDATE`, `NOWAIT` and `SKIP LOCKED`. |
| [16 MVCC](16-mvcc-and-vacuum.md) | An UPDATE writes a new row version and leaves the old one as a dead row. VACUUM cleans dead rows. Readers do not block writers. | Never turn autovacuum off. |
| [18 Idempotency](18-upsert-idempotency-and-job-queues.md) | Assume every event can arrive twice. Let a unique rule decide who goes first: `INSERT ... ON CONFLICT`. | Checking "does it exist?" in code first is a race. |
| [19 Migrations](19-zero-downtime-migrations.md) | Use `CREATE INDEX CONCURRENTLY`, add rules as `NOT VALID` then validate, set a short `lock_timeout`, and change big tables in small batches. | One big UPDATE on millions of rows blocks the site. |
| [20 Connection pool](20-connection-pooling.md) | A connection is a slow, heavy process. Keep a few and reuse them. Total = app instances × pool size, and it must stay under `max_connections`. | Serverless can open too many connections. Use a pooler. |
| [21 Replicas](21-replication-and-read-replicas.md) | A replica is read only and a little behind. After a write, read from the primary or wait for the replica to catch up. | This is the "I saved it but I cannot see it" bug (read-your-writes). |
| [22 Partition and shard](22-partitioning-and-sharding.md) | Partitioning splits one table inside one database. Sharding splits data across several databases. Try indexes, then replicas, then partitioning, and shard last. | Partitioning only helps queries that name the partition column. |
| [23 SQL vs NoSQL](23-sql-vs-nosql-and-redis.md) | The default is Postgres, with `jsonb` for the parts that change shape. Add another store only when a clear problem needs it. | Name the family (key-value, document, ...), not just "NoSQL". |

## ★ Depth, for senior rounds

| Lesson | The one idea |
|---|---|
| [24 One query, start to finish](24-one-query-start-to-finish.md) | Six stops: connect, parse, plan, run, memory, disk. The planner picks the lowest score, and the score is a guess. |
| [25 An index, built and searched](25-an-index-built-and-searched.md) | A B-tree is short and wide. One million rows is only about 3 levels, so a search reads about 4 pages. |
| [26 What an index costs](26-what-an-index-costs.md) | Every index is written on every INSERT. Postgres skips an index when most rows match. A HOT update avoids touching indexes. |
| [27 ORMs compared](27-orms-and-query-tools-compared.md) | The more the tool hides, the less you type and the less you see. Pick Prisma, Drizzle, Kysely or raw SQL by how much SQL you want to control. |

## The 5 questions most likely to come up

The answer is short and is the one to say out loud first. Open the lesson in brackets when you need the full picture.

| # | Question | Short answer |
|---|---|---|
| 1 | "A query is slow. What do you do?" (11, 9, 10) | Run `EXPLAIN ANALYZE` and read the plan from the inside out. Find the node that throws away many rows or takes most of the time. Check for a missing or wrong index (equal columns first, then the sort or range column). Compare guessed rows with actual rows: a big gap means old stats, so run `ANALYZE`. Fix one thing, then measure again. |
| 2 | "How does an index work, and why not index everything?" (9, 26) | An index is a sorted list of one column with the address of each row. It turns "read the whole table" into "read a few pages", and it also helps `ORDER BY` and ranges. It is not free: every index is written on every `INSERT`, and it takes space. Postgres skips an index when most rows match. Index only what your queries use. |
| 3 | "What are the isolation levels? What is a lost update?" (14) | Postgres has three real levels: `READ COMMITTED` (the default), `REPEATABLE READ` and `SERIALIZABLE`. A lost update is read, compute in code, write back: two users overwrite each other. Fix it with `UPDATE ... SET n = n + 1` or a lock (`FOR UPDATE`). Write skew only stops with `SERIALIZABLE`, so be ready to retry. |
| 4 | "Our GraphQL list page is slow but every query is fast." (12) | That is N+1. Count the trips to the database, not the speed of one query. Fix: one query for the list, one query for all the children, then group them in code (DataLoader). Make the DataLoader once per request, because a shared one can leak data between users. |
| 5 | "OFFSET is slow on a big table. What now?" (17) | `OFFSET` reads and throws away every skipped row, so later pages get slower. Use keyset pagination instead: "give me the rows after this one". The sort must be unique, so add the primary key as the last sort column. |

## More questions to practice

Short questions with a short answer each. Say the answer out loud first, then check it. **Added 2026-12-02**, adapted from a study guide I liked ([source](https://claude.ai/artifact/YLAub8pjgiUqLUDjENoFFx)) and reworded in plain English. They become flashcards on the Cards page.

| # | Question | Short answer |
|---|---|---|
| 1 | "Why not index every column?" (09, 26) | Every index slows every write and takes disk and memory. Many single-column indexes also help multi-column queries less than one good composite index. Index for the queries you really run, and drop unused ones (look at `pg_stat_user_indexes`). |
| 2 | "Does the column order in a composite index matter?" (10) | Yes. `(user_id, created_at)` finds "orders of user 42, newest first". `(created_at, user_id)` cannot jump straight to one user. Put the equality columns first, then the range or `ORDER BY` column. |
| 3 | "My query does not use the index. Why?" (09, 10, 11) | Common causes: a function on the column (rewrite it as a range), a leading wildcard like `LIKE '%son'`, a type mismatch, skipping the first column of a composite index, or old statistics (run `ANALYZE`). Also, on a small table or when most rows match, a full scan is simply cheaper. |
| 4 | "Clustered or non-clustered index?" (09) | A clustered index keeps the table rows themselves in index order, so a table can have only one. In MySQL InnoDB the primary key is the clustered index. PostgreSQL keeps rows in an unordered heap, and every index points into it. |
| 5 | "`EXPLAIN` guessed 10 rows but 500,000 came back. What does that mean?" (11) | The planner's statistics are wrong, so it may pick a bad plan. A nested loop is great for 10 rows and terrible for 500,000. Run `ANALYZE`. If that is not enough, raise the statistics target or add extended statistics. |
| 6 | "Is a Seq Scan always bad?" (11) | No. On a small table, or when most rows match, reading in order is cheaper than jumping through an index. It is a problem when the table is big and you want only a few rows. |
| 7 | "What is N+1 and how do you find it?" (12) | One query for a list, then one more query for each item. Find it by logging queries in development or counting queries per request in your monitoring. Fix it with eager loading, a join, or one batched `IN` query. |
| 8 | "What is the downside of keyset pagination?" (17) | You cannot jump to "page 37". You need a stable, unique sort key (add `id` as a tie breaker) and an index that matches the sort. In return, every page costs the same, unlike `OFFSET`. |
| 9 | "Why avoid `SELECT *`?" (01) | It sends columns you do not use, blocks index-only scans, and can break your code when columns change. Naming the columns also shows what the code depends on. |
| 10 | "When would you denormalize?" (07) | When a read is very frequent and a join or sum is measurably too slow, like a feed or a counter. Options: a cached column updated in the same transaction, a summary table, or a materialized view. Say the cost: harder writes, and copies that can drift apart. |
| 11 | "How do you store money?" (08) | As `NUMERIC` with a fixed scale, or as whole cents in an integer. Floats cannot hold 0.1 exactly, so sums drift. Store the currency code next to the amount. |
| 12 | "Auto-increment IDs or UUIDs?" (06) | Auto-increment is small, fast and ordered, but guessable and hard to use across several databases. A random UUID (v4) is unique everywhere and not guessable, but it is bigger and its random order scatters inserts in the index. UUID v7 is time ordered, so it keeps most benefits and inserts in order. |
| 13 | "Optimistic or pessimistic locking?" (15, 13) | Optimistic when conflicts are rare (editing a profile): no lock, just retry on the rare conflict. Pessimistic when conflicts are common or a retry is costly (the last seat, money): lock first with `FOR UPDATE`. |
| 14 | "Two buyers want the last item. How do you stop a double sale?" (13, 15) | Make the check and the change one step: `UPDATE items SET stock = stock - 1 WHERE id = ? AND stock > 0`, then check how many rows changed. Or use `SELECT ... FOR UPDATE` in a transaction. Add `CHECK (stock >= 0)` as a safety net. The wrong way: read the stock in the app, then write it. |
| 15 | "What causes a deadlock, and how do you reduce them?" (15) | A holds row 1 and wants row 2, while B holds row 2 and wants row 1. Reduce them: touch rows in the same order (by id), keep transactions short with no network calls inside, use indexes so fewer rows lock, and retry when the database reports a deadlock. |
| 16 | "Do the SQL standard isolation levels match PostgreSQL?" (14) | Not exactly. PostgreSQL never allows dirty reads: `READ UNCOMMITTED` acts like `READ COMMITTED`. Its `REPEATABLE READ` also blocks phantoms. Higher levels mean fewer surprises but more waiting or retries. |

## Practice from the lessons

- Each lesson has a quiz in `learn/database/quiz/`. Start with the ★★★ lessons.
- For the SQL itself, do the [advanced SQL workbook](advanced-sql-workbook.md).
- For senior questions with long answers, use [senior database interview questions](senior-database-interview-questions.md).

## Honest notes

- The lessons are the source. This page only compresses their "Remember" lines. If this page and a lesson disagree, the lesson is right.
- Check your own project facts before you say them in an interview. Only claim what you really built.
