import { asc, desc, eq, isNotNull } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import type { DashboardData, PlayedMatch } from '../../shared/stats'
import { type App, requireUser } from '../lib/auth'
import { matches, pastMatches, players, teamStats, teams } from '../schema'

export const dashboardRoutes = new Hono<App>()

const indiaDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })

/** Reads one row per match, never each ball. The app works out the figures. */
dashboardRoutes.get('/', requireUser, async (c) => {
  const db = drizzle(c.env.DB)
  const [[main], past, finished] = await db.batch([
    db
      .select({ id: teams.id, name: teams.name, snapshot: teamStats.snapshot })
      .from(teamStats)
      .innerJoin(teams, eq(teams.id, teamStats.teamId)),
    db.select({ data: pastMatches.data }).from(pastMatches).orderBy(desc(pastMatches.playedOn)),
    db.select().from(matches).where(isNotNull(matches.stats)).orderBy(desc(matches.createdAt)),
  ])
  if (!main) return c.json({ team: null, snapshot: null, past: [], played: [] } satisfies DashboardData)
  const squad = await db
    .select({ id: players.id, name: players.name, photo: players.photo, profile: players.profile })
    .from(players)
    .where(eq(players.teamId, main.id))
    .orderBy(asc(players.position))

  const played = finished.flatMap((m): PlayedMatch[] => {
    const index = m.setup.sides.findIndex((s) => s.id === main.id)
    if (index < 0 || !m.stats) return []
    const us = index === 0 ? 0 : 1
    return [
      {
        id: m.id,
        playedOn: indiaDay.format(m.createdAt),
        us,
        opponent: m.setup.sides[us === 0 ? 1 : 0].name,
        result: m.summary.text,
        stats: { ...m.stats, players: m.stats.players[us] },
      },
    ]
  })
  const data: DashboardData = {
    team: { id: main.id, name: main.name, players: squad },
    snapshot: main.snapshot,
    past: past.map((p) => p.data),
    played,
  }
  return c.json(data)
})
