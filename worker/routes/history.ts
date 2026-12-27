import { asc, eq, sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import {
  type Partnership,
  type PlayerRecord,
  type StatsSnapshot,
  type Toss,
  type Totals,
  emptyTotals,
} from '../../shared/stats'
import type { PastMatch } from '../../shared/types'
import { type App, requireScorer } from '../lib/auth'
import { bad, text } from '../lib/input'
import { parseProfile } from '../lib/profile'
import { pastMatches, players, teams, teamStats } from '../schema'
import { MAX_PLAYERS, MAX_TEAMS } from './teams'

const MAX_IMPORT = 500

export const historyRoutes = new Hono<App>()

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
    ...(r.sourceId ? { sourceId: text(r.sourceId, 'Match id') } : {}),
    ...(r.time ? { time: text(r.time, 'Start time', 5) } : {}),
    ...(typeof r.battedFirst === 'boolean' ? { battedFirst: r.battedFirst } : {}),
  }
}

const count = (v: unknown, decimals = false): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e6 && (decimals || Number.isInteger(v))
    ? v
    : bad('The statistics contain a bad number')

function parseSnapshot(raw: unknown): StatsSnapshot {
  const r = raw as { asOf?: unknown; players?: Record<string, PlayerRecord>; partnerships?: Partnership[]; toss?: Toss }
  if (!r.players || !Array.isArray(r.partnerships) || !r.toss) return bad('The statistics are incomplete')
  const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 5).map((x) => text(x, 'Recent score', 8)) : [])
  const totals = (t: Partial<Totals> = {}) =>
    Object.fromEntries(
      Object.keys(emptyTotals()).map((k) => {
        const v = t[k as keyof Totals]
        return [k, k === 'highNotOut' ? v === true : count(v, k === 'batPoints')]
      }),
    ) as Totals
  return {
    asOf: text(r.asOf, 'Date', 10),
    players: Object.fromEntries(
      Object.entries(r.players)
        .slice(0, MAX_PLAYERS)
        .map(([name, p]) => [
          text(name, 'Player name'),
          { totals: totals(p?.totals), form: { bat: list(p?.form?.bat), bowl: list(p?.form?.bowl) } },
        ]),
    ),
    partnerships: r.partnerships.slice(0, 20).map((p) => ({
      names: [text(p?.names?.[0], 'Player name'), text(p?.names?.[1], 'Player name')],
      runs: [count(p?.runs?.[0]), count(p?.runs?.[1])],
      total: count(p?.total),
      balls: count(p?.balls),
    })),
    toss: {
      matches: count(r.toss.matches),
      won: count(r.toss.won),
      batFirst: count(r.toss.batFirst),
      bowlFirst: count(r.toss.bowlFirst),
    },
  }
}

/** Safe to repeat: adds missing players, updates known matches, removes nothing. */
historyRoutes.post('/import', requireScorer, async (c) => {
  const body = await c.req.json<{
    team?: { name?: unknown; players?: unknown }
    matches?: unknown
    stats?: unknown
  } | null>()
  const teamName = text(body?.team?.name, 'Team name')
  if (!Array.isArray(body?.team?.players) || !Array.isArray(body.matches)) return bad('This is not an import file')
  if (body.matches.length > MAX_IMPORT) bad(`Import up to ${MAX_IMPORT} matches at a time`)
  const names = [...new Set(body.team.players.map((p: { name?: unknown } | null) => text(p?.name, 'Player name')))]
  const profiles = new Map(
    body.team.players.flatMap((p: { name?: unknown; profile?: unknown } | null) =>
      p?.profile ? [[text(p.name, 'Player name').toLowerCase(), parseProfile(p.profile)] as const] : [],
    ),
  )
  const past = body.matches.map(parsePast)
  const stats = body.stats ? parseSnapshot(body.stats) : null

  const db = drizzle(c.env.DB)
  const ownerId = c.get('user').id
  const team = await db.select({ id: teams.id }).from(teams).where(eq(teams.name, teamName)).get()
  const squad = team
    ? await db.select().from(players).where(eq(players.teamId, team.id)).orderBy(asc(players.position))
    : []
  if (!team && (await db.$count(teams)) >= MAX_TEAMS) bad(`You can have up to ${MAX_TEAMS} teams`)
  const known = new Set(squad.map((p) => p.name.toLowerCase()))
  const added = names
    .filter((n) => !known.has(n.toLowerCase()))
    .map((name, n) => ({ id: crypto.randomUUID(), name, position: squad.length + n }))
  if (squad.length + added.length > MAX_PLAYERS) bad(`A team can have up to ${MAX_PLAYERS} players`)
  const teamId = team?.id ?? crypto.randomUUID()

  const byName = new Map([...squad, ...added].map((p) => [p.name.toLowerCase(), p.id]))
  const snapshot = stats && {
    ...stats,
    players: Object.fromEntries(
      Object.entries(stats.players).flatMap(([name, record]) => {
        const id = byName.get(name.toLowerCase())
        return id ? [[id, record]] : []
      }),
    ),
  }

  const seen = new Map<string, number>()
  await db.batch([
    db.insert(teams).values({ id: teamId, ownerId, name: teamName, createdAt: Date.now() }).onConflictDoNothing(),
    ...added.map((p) => db.insert(players).values({ ...p, teamId })),
    ...[...profiles].flatMap(([name, profile]) => {
      const id = byName.get(name)
      return id ? [db.update(players).set({ profile }).where(eq(players.id, id))] : []
    }),
    db
      .insert(teamStats)
      .values({ id: 'main', teamId, snapshot })
      .onConflictDoUpdate({ target: teamStats.id, set: snapshot ? { teamId, snapshot } : { teamId } }),
    ...past.map((data) => {
      const base = [data.playedOn, ...data.sides.map((s) => s.name.toLowerCase()).toSorted()].join('|')
      const nth = (seen.get(base) ?? 0) + 1
      seen.set(base, nth)
      return db
        .insert(pastMatches)
        .values({ ownerId, teamName, key: `${base}|${nth}`, playedOn: data.playedOn, data })
        .onConflictDoUpdate({
          target: pastMatches.key,
          set: { data: sql`excluded.data`, teamName },
        })
    }),
  ])
  return c.json({ players: added.length, matches: past.length })
})
