import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import type { PastMatch } from '../../shared/types'
import { type App, requireUser } from '../lib/auth'
import { bad, text } from '../lib/input'
import { pastMatches, players, teams } from '../schema'
import { MAX_PLAYERS, MAX_TEAMS } from './teams'

const MAX_IMPORT = 500

export const historyRoutes = new Hono<App>()

historyRoutes.use('*', requireUser)

historyRoutes.get('/', async (c) => {
  const rows = await drizzle(c.env.DB)
    .select()
    .from(pastMatches)
    .where(eq(pastMatches.ownerId, c.get('user').id))
    .orderBy(desc(pastMatches.playedOn))
  return c.json(rows.map((r) => ({ ...r.data, key: r.key, teamName: r.teamName })))
})

const optional = (v: unknown, what: string) => (v === '' || v == null ? '' : text(v, what, 80))

function parsePast(raw: unknown): PastMatch {
  const r = (raw ?? {}) as Record<string, unknown>
  const playedOn = text(r.playedOn, 'Date', 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(playedOn) || Number.isNaN(Date.parse(playedOn))) bad('A match has a bad date')
  if (!Array.isArray(r.sides) || r.sides.length !== 2) return bad('A match needs two teams')
  const sides = r.sides.map((s: { name?: unknown; score?: unknown } | null) => ({
    name: text(s?.name, 'Team name', 60),
    score: optional(s?.score, 'Score'),
  })) as PastMatch['sides']
  return {
    playedOn,
    sides,
    stage: optional(r.stage, 'Stage'),
    format: optional(r.format, 'Format'),
    ground: optional(r.ground, 'Ground'),
    tournament: optional(r.tournament, 'Tournament'),
    result: optional(r.result, 'Result'),
    finished: r.finished === true,
  }
}

/** Safe to repeat: adds missing players, updates known matches, removes nothing. */
historyRoutes.post('/import', async (c) => {
  const body = await c.req.json<{ team?: { name?: unknown; players?: unknown }; matches?: unknown } | null>()
  const teamName = text(body?.team?.name, 'Team name')
  if (!Array.isArray(body?.team?.players) || !Array.isArray(body.matches)) return bad('This is not an import file')
  if (body.matches.length > MAX_IMPORT) bad(`Import up to ${MAX_IMPORT} matches at a time`)
  const names = [...new Set(body.team.players.map((p: { name?: unknown } | null) => text(p?.name, 'Player name')))]
  const past = body.matches.map(parsePast)

  const db = drizzle(c.env.DB)
  const ownerId = c.get('user').id
  const mine = eq(teams.ownerId, ownerId)
  const team = await db
    .select({ id: teams.id })
    .from(teams)
    .where(and(mine, eq(teams.name, teamName)))
    .get()
  const squad = team
    ? await db.select().from(players).where(eq(players.teamId, team.id)).orderBy(asc(players.position))
    : []
  if (!team && (await db.$count(teams, mine)) >= MAX_TEAMS) bad(`You can have up to ${MAX_TEAMS} teams`)
  const known = new Set(squad.map((p) => p.name.toLowerCase()))
  const added = names.filter((n) => !known.has(n.toLowerCase()))
  if (squad.length + added.length > MAX_PLAYERS) bad(`A team can have up to ${MAX_PLAYERS} players`)
  const teamId = team?.id ?? crypto.randomUUID()

  const seen = new Map<string, number>()
  await db.batch([
    db.insert(teams).values({ id: teamId, ownerId, name: teamName, createdAt: Date.now() }).onConflictDoNothing(),
    ...added.map((name, n) =>
      db.insert(players).values({ id: crypto.randomUUID(), teamId, name, position: squad.length + n }),
    ),
    ...past.map((data) => {
      const base = [data.playedOn, ...data.sides.map((s) => s.name.toLowerCase()).toSorted()].join('|')
      const nth = (seen.get(base) ?? 0) + 1
      seen.set(base, nth)
      return db
        .insert(pastMatches)
        .values({ ownerId, teamName, key: `${base}|${nth}`, playedOn: data.playedOn, data })
        .onConflictDoUpdate({
          target: [pastMatches.ownerId, pastMatches.key],
          set: { data: sql`excluded.data`, teamName },
        })
    }),
  ])
  return c.json({ players: added.length, matches: past.length })
})
