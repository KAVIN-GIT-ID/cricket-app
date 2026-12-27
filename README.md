# New Lions Cricket

Team statistics, results and ball-by-ball live scoring for one team. Runs on Cloudflare's free plan.

## Run it on your PC

```sh
npm install
cp .dev.vars.example .dev.vars   # test login and codes, localhost only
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

| Folder            | Contents                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `shared/`         | Scoring and statistics rules, used by both the app and the server                                        |
| `src/app/`        | Redux store, routes                                                                                      |
| `src/components/` | Reusable UI                                                                                              |
| `src/features/`   | One folder per feature: `auth`, `teams`, `matches`, `scoring`, `live`, `history`, `dashboard`, `players` |
| `src/services/`   | HTTP client and RTK Query base                                                                           |
| `worker/`         | Hono API, D1 schema and the `MatchRoom` Durable Object                                                   |

- **Every ball is an event.** Scores are always recalculated from the events, so undo just drops the last one.
- **Scoring is saved on the device first** and then synced. If two devices score the same match, the scorer chooses which to keep.
- **Viewers get updates over a WebSocket** from one Durable Object per match, which sleeps when idle.

## Who can do what

| Sign in with                   | Access                                                    |
| ------------------------------ | --------------------------------------------------------- |
| No sign-in                     | One live scorecard, only with its link                    |
| `TEAM_CODE`                    | View all stats, results and matches                       |
| `REVIEW_CODE`                  | Everything, on a separate demo database with made-up data |
| `SCORER_CODE`                  | Everything above, plus scoring, teams and importing       |
| Any Google account             | Same as the team code                                     |
| Google, if in `ALLOWED_EMAILS` | Same as the scorer code                                   |

Changing a code signs out everyone who used the old one.

## First deploy

1. Run `npx wrangler login`, then `npx wrangler d1 create cricket-db` and put the `database_id` in `wrangler.jsonc`.
2. Run `npm run db:remote`.
3. Run `npm run deploy`, then `npx wrangler secret put TEAM_CODE` and `npx wrangler secret put SCORER_CODE`. Use long random codes.
4. Sign in with the scorer code and import the team file from the Results page.

Google sign-in uses `GOOGLE_CLIENT_ID` in `wrangler.jsonc`. The site address must be listed under Authorised JavaScript origins in Google Cloud. Anyone can sign in to view. The `ALLOWED_EMAILS` secret lists who can score.

## Android app

`android/` is a small wrapper that opens the live site full screen (a Trusted Web Activity), so website updates need no new Play release.

- **Build:** run `./gradlew bundleRelease` in `android/`. The upload is `app/build/outputs/bundle/release/app-release.aab`.
- **New Play release:** raise `versionCode` in `android/app/build.gradle.kts` first.
- **Upload key:** kept outside git in `data/play/keys`. Back it up.
- **Site link:** `public/.well-known/assetlinks.json` must list the upload key and Google's Play signing key, or the app shows an address bar.

`old-address/` forwards the app's first web address to the current one.
