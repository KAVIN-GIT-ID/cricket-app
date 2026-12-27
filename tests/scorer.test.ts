import { expect, it, vi } from 'vitest'
import type { EventBody, MatchEvent, MatchInfo, SyncRequest } from '../shared/types'
import { ApiError } from '../src/services/http'
import { type Deps, Scorer } from '../src/features/scoring/scorer'

const side = (k: string) => ({ id: k, name: k, players: [1, 2, 3].map((n) => ({ id: k + n, name: k + n })) })
const info: MatchInfo = {
  id: 'm',
  createdAt: 0,
  overs: 5,
  freeHit: true,
  battingFirst: 0,
  sides: [side('a'), side('b')],
}
const start: EventBody = { type: 'start', striker: 'a1', nonStriker: 'a2', bowler: 'b1' }
const one: EventBody = { type: 'ball', delivery: 'legal', bat: 1, wd: 0, b: 0, lb: 0 }

/** Follows the same rules as the real server, with failures that can be switched on. */
function world() {
  const w = { server: [] as MatchEvent[], mode: 'ok' as 'ok' | 'down' | 'lostReply', disk: undefined as never }
  const deps: Deps = {
    load: async () => structuredClone(w.disk),
    save: async (s) => void (w.disk = s as never),
    fetchMatch: async () => {
      if (w.mode === 'down') throw new ApiError(0, 'down')
      return { info, events: [...w.server], canScore: true }
    },
    send: async (r: SyncRequest) => {
      if (w.mode === 'down') throw new ApiError(0, 'down')
      if (r.expected.count !== w.server.length || r.expected.last !== (w.server.at(-1)?.eid ?? null))
        throw new ApiError(409, 'conflict', { events: [...w.server] })
      w.server = [...w.server.slice(0, r.from), ...r.events]
      if (w.mode === 'lostReply') throw new ApiError(0, 'lost')
    },
    retryMs: 1e6,
  }
  return { w, deps }
}
const settled = (s: Scorer, status: string) => vi.waitFor(() => expect(s.snapshot()?.status).toBe(status))

it('keeps balls scored offline, survives a restart, then uploads them', async () => {
  const { w, deps } = world()
  const a = new Scorer(deps)
  await a.open()
  w.mode = 'down'
  a.add(start)
  a.add(one)
  await settled(a, 'offline')
  a.close()
  const b = new Scorer(deps)
  await b.open()
  expect(b.snapshot()!.events).toHaveLength(2)
  w.mode = 'ok'
  b.retry()
  await settled(b, 'saved')
  expect(w.server).toEqual(b.snapshot()!.events)
})

it('does not double-count when the reply is lost, even after an undo', async () => {
  const { w, deps } = world()
  const s = new Scorer(deps)
  await s.open()
  s.add(start)
  await settled(s, 'saved')
  w.mode = 'lostReply'
  s.add(one)
  await settled(s, 'offline')
  expect(w.server).toHaveLength(2)
  w.mode = 'down'
  s.undo()
  await settled(s, 'offline')
  s.close()
  w.mode = 'ok'
  const again = new Scorer(deps)
  await again.open()
  await settled(again, 'saved')
  expect(w.server.map((e) => e.type)).toEqual(['start'])
})

it('asks before overwriting a score from another device', async () => {
  for (const keep of ['mine', 'theirs'] as const) {
    const { w, deps } = world()
    const s = new Scorer(deps)
    await s.open()
    s.add(start)
    await settled(s, 'saved')
    const other = { ...one, eid: 'other' } as MatchEvent
    w.server.push(other)
    s.add(one)
    await settled(s, 'conflict')
    expect(w.server.at(-1)).toEqual(other)
    await s.resolve(keep)
    await settled(s, 'saved')
    expect(w.server).toEqual(s.snapshot()!.events)
    expect(w.server.at(-1)!.eid === 'other').toBe(keep === 'theirs')
  }
})

it('refuses an impossible ball', async () => {
  const s = new Scorer(world().deps)
  await s.open()
  expect(s.add(one)).toBeTruthy()
  expect(s.snapshot()!.events).toHaveLength(0)
})

it('recovers when a reply is lost and scoring carries on without signal', async () => {
  const { w, deps } = world()
  const s = new Scorer(deps)
  await s.open()
  w.mode = 'lostReply'
  s.add(start)
  await settled(s, 'offline')
  w.mode = 'down'
  for (let n = 0; n < 4; n++) {
    s.add(one)
    await new Promise((r) => setTimeout(r, 5))
  }
  s.undo()
  w.mode = 'ok'
  s.retry()
  await settled(s, 'saved')
  expect(w.server).toHaveLength(4)
  expect(w.server).toEqual(s.snapshot()!.events)
})
