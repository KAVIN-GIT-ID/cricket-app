# Cricket Scorer

Ball-by-ball cricket scoring with live scorecards. Runs on Cloudflare's free plan.

## Run it on your PC

```sh
npm install
cp .dev.vars.example .dev.vars   # turns on a test login, localhost only
npm run db:local
npm run dev
```

## Commands

| Command               | What it does                                         |
| --------------------- | ---------------------------------------------------- |
| `npm run check`       | Typecheck, lint and unit tests                       |
| `npm run db:generate` | Make a migration after changing `worker/schema.ts`   |
| `npm run types`       | Refresh Worker types after changing `wrangler.jsonc` |
| `npm run deploy`      | Build and publish to Cloudflare                      |

## How it is organised

| Folder            | Contents                                                                         |
| ----------------- | -------------------------------------------------------------------------------- |
| `shared/`         | Scoring rules, used by both the app and the server                               |
| `src/app/`        | Redux store, routes                                                              |
| `src/components/` | Reusable UI                                                                      |
| `src/features/`   | One folder per feature: `auth`, `teams`, `matches`, `scoring`, `live`, `history` |
| `src/services/`   | HTTP client and RTK Query base                                                   |
| `worker/`         | Hono API, D1 schema and the `MatchRoom` Durable Object                           |

- **Every ball is an event.** Scores are always recalculated from the events, so undo just drops the last one.
- **Scoring is saved on the device first** and then synced. If two devices score the same match, the scorer chooses which to keep.
- **Viewers get updates over a WebSocket** from one Durable Object per match, which sleeps when idle.

## First deploy

1. In Google Cloud Console, create an OAuth client ID (Web application). Add your site's address under Authorised JavaScript origins.
2. Put it in `GOOGLE_CLIENT_ID` in `wrangler.jsonc`.
3. Run `npx wrangler login`, then `npx wrangler d1 create cricket-db` and add the `database_id` to `wrangler.jsonc`.
4. Run `npm run db:remote`, then `npm run deploy`.
