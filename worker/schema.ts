import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import type { EventBody, MatchSetup, MatchSummary, PastMatch } from '../shared/types'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  googleSub: text('google_sub').notNull().unique(),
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
  (t) => [primaryKey({ columns: [t.ownerId, t.key] })],
)
