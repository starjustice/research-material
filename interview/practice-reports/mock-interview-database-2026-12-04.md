# Mock interview report: database (senior level, 6 questions)

Date: 2026-12-04. Topic: PostgreSQL and database design. Earlier database report: `advanced-interview-database-2026-09-18.md` (that one was harder and went into internals).

## Questions and results

| # | Question | Result | Good | Missing or wrong |
|---|---|---|---|---|
| 1 | How does an index on `email` make a lookup faster? | Partial | B-tree, phone book picture, root page then child pages | Said the string is converted to a number (not how a B-tree works). Never said what is at the bottom: the row address, then a trip to the table. Did not say it avoids reading the whole table. |
| 2 | List page is slow, every query is fast (N+1) | Partial | Saw "many small queries to the same table" and wanted to combine them. Prisma `include` is a valid fix. | Never named N+1. Never counted the queries (1 for the list plus 50). Offered pagination as a fix, which does not fix N+1. |
| 3 | Two users buy the last item (lost update) | Strong | Right cause, `FOR UPDATE`. On the hot item: users queue up, the connection pool runs out, Redis as a gate with a rollback step. | Did not say the one-line fix `UPDATE ... SET stock = stock - 1 WHERE stock > 0`. On the crash case, did not say Postgres is the truth. A background fix job is a weak answer on its own. |
| 4 | Query on 20M rows went from fast to 8 seconds | Partial | `EXPLAIN ANALYZE`, `ANALYZE` for statistics, index on `customer_id` | Second index suggested `order_id`. It should be `(customer_id, created_at DESC)` so the newest 20 rows come straight from the index with no sort. Did not say what to read in the plan. |
| 5 | Add a `NOT NULL` column to a 50M row table | Partial | Phased plan: add column, backfill, update the backend. Knows an update writes new row versions. Knows to batch. | One million rows per batch is too big. 1,000 to 10,000 with a short pause is normal. Did not mention that a constant default is fast in Postgres 11 and later, or how to add `NOT NULL` safely after the backfill. |
| 6 | A real database decision from your project (Skyworx) | Partial | Real example, honest about the cost: logic in triggers and views is hard to check. | Told as "it was comfortable", not as a decision with another option you rejected. No way to reduce the pain (tests, migration files, notes). |

## Ratings (1 to 5)

- **Technical depth: 3.** Good on locks and pool limits. Weak on how an index is read and on what a good index looks like.
- **Communication and structure: 3.** Easy to follow, but answers start with the detail instead of the main point.
- **Senior signals: 3.** Strong on cost (queue, pool, drift between Redis and Postgres, hard-to-check logic in the database). Weak at naming the other option.
- **Honesty under pressure: 3.** You gave a guess twice (number conversion, `order_id`) without saying you were unsure. A guess with "I am not sure" scores better than a confident wrong answer.

## Change since 2026-09-18

Better: you gave full answers, did not skip, and reasoned out loud. The lost update and hot item questions were strong, and the Skyworx answer was real. Not better yet: how an index works inside, and picking the right index for a query with `ORDER BY`.

## Top 3 improvements

1. **Say the leaf step of an index.** Lead with: the tree compares sorted values, the bottom holds the row address, the database then fetches that row. Practise saying it in three sentences.
2. **Match the index to the whole query.** Equal columns first, then the sort column: `(customer_id, created_at DESC)`. Then say what the plan looked like before and after.
3. **Tell project stories as decisions.** Use: the problem, the option I chose, the option I did not choose, the cost, what I would do now. Use the Skyworx triggers and views story.

## What to review

- `learn/database/09-indexes-and-b-trees.md` and `learn/database/25-an-index-built-and-searched.md` (what is at the bottom of a B-tree).
- `learn/database/10-composite-partial-and-covering-indexes.md` and `learn/database/11-reading-explain.md` (the right index and reading the plan).
- `learn/database/12-n-plus-1-queries-and-orms.md` (count the queries, then batch).
- `learn/database/19-zero-downtime-migrations.md` (add column, backfill in small batches, then `NOT NULL`).
- `learn/database/13-transactions-and-acid.md` and `learn/database/15-locks-and-deadlocks.md` (the atomic update as an alternative to a lock).
