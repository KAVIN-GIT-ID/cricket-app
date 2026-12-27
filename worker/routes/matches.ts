import { and, asc, desc, eq, inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { replay, summarise } from '../../shared/scoring'
import type { MatchSetup, Side, SyncRequest } from '../../shared/types'
import { type App, currentUser, requireUser } from '../lib/auth'
import { bad, text } from '../lib/input'
import { loadEvents } from '../room'
import { matches, players, teams } from '../schema'

const MAX_MATCHES = 500

const matchId = () => {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789'
  // 31 letters: dropping bytes of 248 and up keeps every letter equally likely.
  let id = ''
  while (id.length < 12)
    for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && id.length < 12) id += letters[b % 31]
  return id
}

export const matchRoutes = new Hono<App>()

matchRoutes.get('/', requireUser, async (c) => {
  const rows = await drizzle(c.env.DB)
    .select()
    .from(matches)
    .where(eq(matches.ownerId, c.get('user').id))
    .orderBy(desc(matches.createdAt))
    .limit(50)
  return c.json(
    rows.map((m) => ({
      id: m.id,
      createdAt: m.createdAt,
      overs: m.setup.overs,
      names: [m.setup.sides[0].name, m.setup.sides[1].name],
      summary: m.summary,
    })),
  )
})

matchRoutes.post('/', requireUser, async (c) => {
  const body = await c.req.json<{ overs?: unknown; freeHit?: unknown; battingFirst?: unknown; sides?: unknown }>()
  const overs = Number(body.overs)
  if (!Number.isInteger(overs) || overs < 1 || overs > 50) bad('Overs must be 1 to 50')
  if (body.battingFirst !== 0 && body.battingFirst !== 1) return bad('Choose who bats first')
  if (!Array.isArray(body.sides) || body.sides.length !== 2) return bad('Choose two teams')
  const picks = body.sides.map((s: { teamId?: unknown; players?: unknown }) => ({
    teamId: text(s?.teamId, 'Team'),
    players: Array.isArray(s?.players) ? (s.players as unknown[]) : [],
  }))
  if (picks[0].teamId === picks[1].teamId) bad('Choose two different teams')

  const db = drizzle(c.env.DB)
  const owner = c.get('user').id
  const ids = picks.map((p) => p.teamId)
  const found = await db
    .select()
    .from(teams)
    .where(and(eq(teams.ownerId, owner), inArray(teams.id, ids)))
  const squad = await db.select().from(players).where(inArray(players.teamId, ids)).orderBy(asc(players.position))
  if ((await db.$count(matches, eq(matches.ownerId, owner))) >= MAX_MATCHES)
    bad(`You can have up to ${MAX_MATCHES} matches`)
  const sides = picks.map((pick): Side => {
    const team = found.find((t) => t.id === pick.teamId) ?? bad('Team not found')
    const playing = squad.filter((p) => p.teamId === team.id && pick.players.includes(p.id))
    if (playing.length < 2) bad(`${team.name} needs at least 2 players`)
    return { id: team.id, name: team.name, players: playing.map(({ id, name }) => ({ id, name })) }
  }) as [Side, Side]

  const setup: MatchSetup = { overs, freeHit: body.freeHit !== false, battingFirst: body.battingFirst, sides }
  const id = matchId()
  await db
    .insert(matches)
    .values({ id, ownerId: owner, setup, summary: summarise(setup, replay(setup, [])), createdAt: Date.now() })
  return c.json({ id })
})

/** Public: anyone with the link can follow the match. */
matchRoutes.get('/:id', async (c) => {
  const id = c.req.param('id')
  const [match, user] = await Promise.all([
    drizzle(c.env.DB).select().from(matches).where(eq(matches.id, id)).get(),
    currentUser(c),
  ])
  if (!match) return c.notFound()
  return c.json({
    info: { ...match.setup, id, createdAt: match.createdAt },
    events: await loadEvents(c.env.DB, id),
    canScore: user?.id === match.ownerId,
  })
})

matchRoutes.get('/:id/live', async (c) => {
  if (c.req.header('Upgrade') !== 'websocket') return bad('Expected a WebSocket')
  const id = c.req.param('id')
  if (!(await drizzle(c.env.DB).select({ id: matches.id }).from(matches).where(eq(matches.id, id)).get()))
    return c.notFound()
  return c.env.ROOMS.get(c.env.ROOMS.idFromName(id)).fetch(new Request(`https://room/${id}`, c.req.raw))
})

matchRoutes.post('/:id/sync', requireUser, async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json<SyncRequest>()
  if (!body || !Array.isArray(body.events) || typeof body.expected !== 'object' || !body.expected)
    return bad('Bad request')
  const owner = await drizzle(c.env.DB)
    .select({ ownerId: matches.ownerId })
    .from(matches)
    .where(eq(matches.id, id))
    .get()
  if (!owner) return c.notFound()
  if (owner.ownerId !== c.get('user').id) return c.json({ error: 'Only the scorer can change this match' }, 403)
  const result = await c.env.ROOMS.get(c.env.ROOMS.idFromName(id)).sync(id, body)
  if (result.ok) return c.json(result.head)
  if (result.reason === 'conflict') return c.json({ error: 'Scored on another device', events: result.events }, 409)
  if (result.reason === 'invalid') return c.json({ error: result.message }, 422)
  return c.notFound()
})

matchRoutes.delete('/:id', requireUser, async (c) => {
  const id = c.req.param('id')
  const gone = await drizzle(c.env.DB)
    .delete(matches)
    .where(and(eq(matches.id, id), eq(matches.ownerId, c.get('user').id)))
    .returning({ id: matches.id })
  if (gone.length) await c.env.ROOMS.get(c.env.ROOMS.idFromName(id)).removed()
  return c.json({ ok: true })
})
