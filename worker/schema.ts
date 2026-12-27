import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import type { MatchStats, StatsSnapshot } from '../shared/stats'
import type { EventBody, MatchSetup, MatchSummary, PastMatch, PlayerProfile } from '../shared/types'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  /** How they signed in: a Google account id or 'code:<hash>' for a team code. */
  subject: text('google_sub').notNull().unique(),
  email: text('email').notNull().default(''),
  name: text('name').notNull(),
  createdAt: integer('created_at').notNull(),
})

export const sessions = sqliteTable(
  'sessions',
  {
    /** SHA-256 of the cookie, so a database leak does not expose logins. */
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: integer('expires_at').notNull(),
  },
  (t) => [index('sessions_user').on(t.userId)],
)

export const teams = sqliteTable(
  'teams',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [index('teams_owner').on(t.ownerId)],
)

export const players = sqliteTable(
  'players',
  {
    id: text('id').primaryKey(),
    teamId: text('team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    position: integer('position').notNull(),
    /** Version of the stored picture, or null without one. The files are in R2: see lib/photos.ts. */
    photo: text('photo'),
    profile: text('profile', { mode: 'json' }).$type<PlayerProfile>(),
  },
  (t) => [index('players_team').on(t.teamId)],
)

export const matches = sqliteTable(
  'matches',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Copy of teams and players, so later team edits never change an old scorecard. */
    setup: text('setup', { mode: 'json' }).$type<MatchSetup>().notNull(),
    summary: text('summary', { mode: 'json' }).$type<MatchSummary>().notNull(),
    eventCount: integer('event_count').notNull().default(0),
    lastEid: text('last_eid'),
    /** Filled in when the match finishes. */
    stats: text('stats', { mode: 'json' }).$type<MatchStats>(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [index('matches_owner').on(t.ownerId, t.createdAt)],
)

/** One row per ball, plus rows for new batters, bowlers and so on. */
export const events = sqliteTable(
  'events',
  {
    matchId: text('match_id')
      .notNull()
      .references(() => matches.id, { onDelete: 'cascade' }),
    seq: integer('seq').notNull(),
    eid: text('eid').notNull(),
    data: text('data', { mode: 'json' }).$type<EventBody>().notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.matchId, t.seq] })],
)

/** Results copied from another app, without ball-by-ball detail. */
export const pastMatches = sqliteTable(
  'past_matches',
  {
    ownerId: text('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    teamName: text('team_name').notNull(),
    /** Same match, same key, so importing twice updates instead of duplicating. */
    key: text('key').notNull(),
    playedOn: text('played_on').notNull(),
    data: text('data', { mode: 'json' }).$type<PastMatch>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.key] })],
)

/** One row: which team this app belongs to, and its statistics from before the app was used. */
export const teamStats = sqliteTable('team_stats', {
  id: text('id').primaryKey(),
  teamId: text('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  snapshot: text('snapshot', { mode: 'json' }).$type<StatsSnapshot>(),
})
