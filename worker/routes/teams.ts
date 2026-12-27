import { and, asc, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { type App, requireUser } from '../lib/auth'
import { bad, text } from '../lib/input'
import { players, teams } from '../schema'

export const MAX_TEAMS = 50
export const MAX_PLAYERS = 40

export const teamRoutes = new Hono<App>()

teamRoutes.use('*', requireUser)

teamRoutes.get('/', async (c) => {
  const db = drizzle(c.env.DB)
  const owner = c.get('user').id
  const [list, squad] = await db.batch([
    db
      .select({ id: teams.id, name: teams.name })
      .from(teams)
      .where(eq(teams.ownerId, owner))
      .orderBy(asc(teams.createdAt)),
    db
      .select({ id: players.id, name: players.name, teamId: players.teamId })
      .from(players)
      .innerJoin(teams, eq(teams.id, players.teamId))
      .where(eq(teams.ownerId, owner))
      .orderBy(asc(players.position)),
  ])
  return c.json(
    list.map((t) => ({ ...t, players: squad.filter((p) => p.teamId === t.id).map(({ id, name }) => ({ id, name })) })),
  )
})

type TeamInput = { name?: unknown; players?: unknown }
function parseTeam(body: TeamInput) {
  const name = text(body.name, 'Team name')
  if (!Array.isArray(body.players) || body.players.length < 2 || body.players.length > MAX_PLAYERS)
    return bad(`A team needs 2 to ${MAX_PLAYERS} players`)
  const list = body.players.map((p: { id?: unknown; name?: unknown }) => ({
    id: typeof p?.id === 'string' ? p.id : null,
    name: text(p?.name, 'Player name'),
  }))
  if (new Set(list.map((p) => p.name.toLowerCase())).size !== list.length) bad('Two players have the same name')
  return { name, players: list }
}

teamRoutes.post('/', async (c) => {
  const input = parseTeam(await c.req.json())
  const db = drizzle(c.env.DB)
  const owner = c.get('user').id
  if ((await db.$count(teams, eq(teams.ownerId, owner))) >= MAX_TEAMS) bad(`You can have up to ${MAX_TEAMS} teams`)
  const id = crypto.randomUUID()
  const squad = input.players.map((p) => ({ id: crypto.randomUUID(), name: p.name }))
  await db.batch([
    db.insert(teams).values({ id, ownerId: owner, name: input.name, createdAt: Date.now() }),
    ...squad.map((p, position) => db.insert(players).values({ ...p, teamId: id, position })),
  ])
  return c.json({ id, name: input.name, players: squad })
})

teamRoutes.put('/:id', async (c) => {
  const input = parseTeam(await c.req.json())
  const db = drizzle(c.env.DB)
  const id = c.req.param('id')
  const mine = and(eq(teams.id, id), eq(teams.ownerId, c.get('user').id))
  if (!(await db.select({ id: teams.id }).from(teams).where(mine).get())) return c.notFound()
  const known = new Set(
    (await db.select({ id: players.id }).from(players).where(eq(players.teamId, id))).map((p) => p.id),
  )
  // Existing players keep their id; an id from another team is ignored.
  const squad = input.players.map((p) => {
    const keep = p.id && known.delete(p.id) ? p.id : null
    return { id: keep ?? crypto.randomUUID(), name: p.name, isNew: !keep }
  })
  await db.batch([
    db.update(teams).set({ name: input.name }).where(mine),
    ...[...known].map((gone) => db.delete(players).where(eq(players.id, gone))),
    ...squad.map((p, position) =>
      p.isNew
        ? db.insert(players).values({ id: p.id, name: p.name, teamId: id, position })
        : db.update(players).set({ name: p.name, position }).where(eq(players.id, p.id)),
    ),
  ])
  return c.json({ id, name: input.name, players: squad.map(({ id, name }) => ({ id, name })) })
})

teamRoutes.delete('/:id', async (c) => {
  await drizzle(c.env.DB)
    .delete(teams)
    .where(and(eq(teams.id, c.req.param('id')), eq(teams.ownerId, c.get('user').id)))
  return c.json({ ok: true })
})
