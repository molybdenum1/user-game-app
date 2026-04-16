# User Game App — Leaderboard Backend

Backend service for a gamified application with a global leaderboard.
TypeScript, Express, MariaDB, plain SQL.

## Project Structure

```
src/
  app.ts                  Express app (routes, middleware)
  server.ts               Entry point
  config/                 Environment config
  db/                     mysql2 connection pool
  middlewares/             Error handler
  modules/
    scores/               POST /scores
    leaderboard/          GET /leaderboard
    users/                GET /users/:id/rank
  utils/                  Types, async handler
sql/schema.sql            Tables + indexes
scripts/seed.ts           100k users, 500k scores
```

## Prerequisites

- Node.js ≥ 18
- Docker + Docker Compose

## Setup

```bash
# 1. Start MariaDB (schema applied automatically on first run)
docker compose up -d

# 2. Install dependencies
npm install

# 3. Create .env (defaults work with docker-compose)
cp .env.example .env

# 4. Seed the database (~60s)
npm run seed

# 5. Start the server
npm run dev
```

To reset the database:

```bash
docker compose down -v && docker compose up -d
```

If using an external MariaDB:

```bash
mysql -u root -p < sql/schema.sql
```

### Environment Variables

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=game_app
DB_USER=root
DB_PASSWORD=root
```

## API

### `POST /scores`

```json
{ "user_id": 1, "value": 150 }
```

| Status | Meaning |
|--------|---------|
| 201 | Score created |
| 400 | Validation error |
| 404 | User does not exist |

### `GET /leaderboard`

Top 100 users by total score. Ordering is deterministic:
`total_score DESC → last_activity DESC → user_id ASC`.

```json
[
  {
    "rank": 1,
    "username": "user_000042",
    "total_score": 4870,
    "average_score": 487.0,
    "last_activity": "2026-04-16T12:00:00.000Z"
  }
]
```

### `GET /users/:id/rank`

```json
{
  "user_id": 42,
  "username": "user_000042",
  "rank": 7,
  "total_score": 4870
}
```

| Status | Meaning |
|--------|---------|
| 200 | OK (`rank = 0` if user has no scores) |
| 404 | User does not exist |

### Error format

```json
{ "error": "User with id 999999 does not exist" }
```

### Example requests

```bash
curl -X POST http://localhost:3000/scores \
  -H "Content-Type: application/json" \
  -d '{"user_id":1,"value":150}'

curl http://localhost:3000/leaderboard

curl http://localhost:3000/users/42/rank
```

## Ranking

Uses `DENSE_RANK()` — tied users share the same rank, no ranks are skipped.

```
Scores: 500, 500, 400
Ranks:    1,   1,   2
```

## Seed Data

- 100,000 users with unique usernames
- 500,000 score records, randomized values (10–1000)
- Batch inserts (~5,000 per query), finishes in ~60s

## Design Decisions

| Decision | Why |
|----------|-----|
| mysql2/promise | Lightweight, async, MariaDB-compatible |
| Plain SQL | Transparent, easy to review and optimize |
| Modular structure | Readable, scales with features |
| Append-only scores | Auditability, analytics-friendly |
| Covering index `(user_id, value, created_at)` | Leaderboard aggregation from index alone |
| FK constraint on scores | Referential integrity at DB level |
| `AppError` class | Typed error handling, no `any` casts |

## Limitations

Leaderboard and rank queries aggregate from raw score rows on every request.
At 100k users this is fine (~200ms). Would not scale to millions without changes.

**What I'd add with more time:**

- Pre-aggregated totals table (materialized or trigger-based)
- Redis cache for `/leaderboard`
- Pagination with cursor-based API
- Auth (JWT or API key)
- Rate limiting (`express-rate-limit`)
- Tests (Jest + Supertest)
- Docker Compose for the full app (not just DB)
- Observability (structured logging, metrics)