import { describe, expect, it } from 'vitest'
import { availableBowlers, parseEvent, replay, summarise } from '../shared/scoring'
import type { Ball, EventBody, MatchSetup } from '../shared/types'

const side = (k: string, n: number) => ({
  id: k,
  name: k.toUpperCase(),
  players: Array.from({ length: n }, (_, i) => ({ id: `${k}${i + 1}`, name: `${k}${i + 1}` })),
})
const setup = (over: Partial<MatchSetup> = {}, n = 4): MatchSetup => ({
  overs: 2,
  freeHit: true,
  battingFirst: 0,
  sides: [side('a', n), side('b', n)],
  ...over,
})
const ball = (p: Partial<Ball> = {}): Ball => ({ type: 'ball', delivery: 'legal', bat: 0, wd: 0, b: 0, lb: 0, ...p })
const runs = (...r: number[]) => r.map((bat) => ball({ bat }))
const open: EventBody = { type: 'start', striker: 'a1', nonStriker: 'a2', bowler: 'b1' }
const chase: EventBody = { type: 'start', striker: 'b1', nonStriker: 'b2', bowler: 'a1' }
const out = (id: string, kind: 'bowled' | 'caught' | 'runout' = 'bowled') => ball({ wicket: { kind, out: id } })

describe('strike', () => {
  it('rotates on odd runs and at the end of the over', () => {
    expect(replay(setup(), [open, ...runs(1)]).innings[0].striker).toBe('a2')
    expect(replay(setup(), [open, ...runs(2)]).innings[0].striker).toBe('a1')
    const s = replay(setup(), [open, ...runs(0, 0, 0, 0, 0, 1)])
    expect(s.innings[0].striker).toBe('a1')
    expect(s.phase).toBe('bowler')
  })
  it('puts a new batter at the non-striker end after a last-ball wicket', () => {
    const s = replay(setup(), [open, ...runs(0, 0, 0, 0, 0), out('a1'), { type: 'batter', id: 'a3' }])
    expect(s.innings[0]).toMatchObject({ striker: 'a2', nonStriker: 'a3' })
    expect(s.phase).toBe('bowler')
  })
  it('counts only runs actually run on wides', () => {
    expect(replay(setup(), [open, ball({ delivery: 'wd' })]).innings[0].striker).toBe('a1')
    expect(replay(setup(), [open, ball({ delivery: 'wd', wd: 1 })]).innings[0].striker).toBe('a2')
  })
})

describe('extras', () => {
  it('charges wides and no-balls to the bowler but not byes', () => {
    const i = replay(setup(), [
      open,
      ball({ delivery: 'wd', wd: 4 }),
      ball({ delivery: 'nb', bat: 6 }),
      ball({ b: 2 }),
      ball({ lb: 1 }),
      ball({ delivery: 'nb', lb: 2 }),
    ]).innings[0]
    expect(i.runs).toBe(5 + 7 + 2 + 1 + 3)
    expect(i.legal).toBe(2)
    expect(i.extras).toEqual({ wd: 5, nb: 2, b: 2, lb: 3 })
    expect(i.bowlers[0]).toMatchObject({ runs: 13, balls: 2 })
    expect(i.batters[0]).toMatchObject({ runs: 6, balls: 3, sixes: 1 })
    const bat = i.batters.reduce((t, b) => t + b.runs, 0)
    expect(bat + 5 + 2 + 2 + 3).toBe(i.runs)
  })
  it('gives a maiden for byes, not for a wide', () => {
    const byes = replay(setup(), [open, ball({ b: 4 }), ...runs(0, 0, 0, 0, 0)])
    expect(byes.innings[0].bowlers[0].maidens).toBe(1)
    const wide = replay(setup(), [open, ball({ delivery: 'wd' }), ...runs(0, 0, 0, 0, 0, 0)])
    expect(wide.innings[0].bowlers[0].maidens).toBe(0)
  })
  it('keeps the free hit through a wide and blocks bowled', () => {
    const base = [open, ball({ delivery: 'nb' }), ball({ delivery: 'wd' })]
    expect(replay(setup(), base).innings[0].freeHit).toBe(true)
    expect(() => replay(setup(), [...base, out('a1')])).toThrow()
    expect(replay(setup(), [...base, out('a1', 'runout')]).innings[0].wickets).toBe(1)
    expect(replay(setup(), [...base, ball()]).innings[0].freeHit).toBe(false)
    expect(replay(setup({ freeHit: false }), [...base, out('a1')]).innings[0].wickets).toBe(1)
  })
})

describe('wickets', () => {
  it('does not credit run outs to the bowler, and counts completed runs', () => {
    const i = replay(setup(), [open, ball({ bat: 1, wicket: { kind: 'runout', out: 'a2', fielder: 'b3' } })]).innings[0]
    expect(i).toMatchObject({ runs: 1, wickets: 1, striker: null, nonStriker: 'a1' })
    expect(i.bowlers[0].wickets).toBe(0)
  })
  it('ends the innings when all out', () => {
    const s = replay(setup(), [
      open,
      out('a1'),
      { type: 'batter', id: 'a3' },
      out('a3'),
      { type: 'batter', id: 'a4' },
      out('a4'),
    ])
    expect(s.innings[0]).toMatchObject({ wickets: 3, closed: true })
    expect(s.phase).toBe('start')
  })
  it('lets a retired batter return', () => {
    const s = replay(setup(), [
      open,
      ...runs(2),
      { type: 'retire', id: 'a1' },
      { type: 'batter', id: 'a3' },
      out('a3'),
      { type: 'batter', id: 'a1' },
      ...runs(4),
    ])
    expect(s.innings[0].batters[0]).toMatchObject({ runs: 6, status: 'in' })
  })
  it('rejects runs with a caught dismissal and an unknown batter', () => {
    expect(() => replay(setup(), [open, ball({ bat: 1, wicket: { kind: 'caught', out: 'a1' } })])).toThrow()
    expect(() => replay(setup(), [open, out('a4')])).toThrow()
  })
})

describe('results', () => {
  const first = [open, ...runs(4, 0, 0, 0, 0, 0), { type: 'bowler', id: 'b2' } as EventBody, ...runs(0, 0, 0, 0, 0, 0)]
  it('won by wickets as soon as the target is reached', () => {
    const s = replay(setup(), [...first, chase, ...runs(6)])
    expect(s).toMatchObject({ target: 5, phase: 'done', result: 'B won by 3 wickets' })
    expect(() => replay(setup(), [...first, chase, ...runs(6, 1)])).toThrow()
  })
  it('won by runs, tied and abandoned', () => {
    expect(replay(setup(), [...first, chase, ...runs(3), { type: 'endInnings' }]).result).toBe('A won by 1 run')
    expect(replay(setup(), [...first, chase, ...runs(4), { type: 'endInnings' }]).result).toBe('Match tied')
    expect(replay(setup(), [open, { type: 'abandon' }]).result).toBe('No result')
  })
  it('summarises in side order when the second side bats first', () => {
    const m = setup({ battingFirst: 1 })
    const s = replay(m, [{ type: 'start', striker: 'b1', nonStriker: 'b2', bowler: 'a1' }, ...runs(4)])
    expect(summarise(m, s)).toEqual({ status: 'live', scores: ['', '4/0 (0.1)'], text: 'B batting' })
  })
})

it('stops a bowler bowling two overs in a row', () => {
  const events = [open, ...runs(0, 0, 0, 0, 0, 0)]
  expect(availableBowlers(setup(), replay(setup(), events).innings[0]).map((p) => p.id)).not.toContain('b1')
  expect(() => replay(setup(), [...events, { type: 'bowler', id: 'b1' }])).toThrow()
})

it('drops unknown fields and rejects bad input', () => {
  expect(parseEvent({ eid: 'x', type: 'swap', evil: 1 })).toEqual({ eid: 'x', type: 'swap' })
  for (const bad of [
    null,
    {},
    { eid: 'x', type: 'nope' },
    { ...ball(), eid: 'x', bat: -1 },
    { ...ball(), eid: 'x', bat: 1.5 },
  ])
    expect(() => parseEvent(bad)).toThrow()
})
