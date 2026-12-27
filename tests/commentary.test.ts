import { expect, test } from 'vitest'
import { commentary } from '../shared/commentary'
import type { Ball, EventBody, MatchSetup } from '../shared/types'

const side = (id: string) => ({ id, name: id, players: [1, 2, 3].map((n) => ({ id: id + n, name: `${id} ${n}` })) })
const setup: MatchSetup = { overs: 2, freeHit: true, battingFirst: 0, sides: [side('A'), side('B')] }
const start: EventBody = { type: 'start', striker: 'A1', nonStriker: 'A2', bowler: 'B1' }
const ball = (b: Partial<Ball> = {}): Ball => ({ type: 'ball', delivery: 'legal', bat: 0, wd: 0, b: 0, lb: 0, ...b })
const balls = (...events: EventBody[]) => commentary(setup, [start, ...events])[0].filter((n) => n.type === 'ball')

test('describes runs, extras and who faced', () => {
  const list = balls(ball({ bat: 1 }), ball({ bat: 6 }), ball({ delivery: 'wd', wd: 1 }), ball({ lb: 2 }))
  expect(list.map((n) => [n.at, n.title, n.text])).toEqual([
    ['0.1', 'B 1 to A 1', '1 run.'],
    ['0.2', 'B 1 to A 2', 'SIX.'],
    ['0.3', 'B 1 to A 2', 'Wide, plus 1 run.'],
    ['0.3', 'B 1 to A 1', '2 leg byes.'],
  ])
  expect(list.map((n) => n.boundary)).toEqual([false, true, false, false])
})

test('describes wickets, free hits and run outs with runs', () => {
  const list = balls(
    ball({ delivery: 'nb', bat: 4 }),
    ball({ bat: 1, wicket: { kind: 'runout', out: 'A1', fielder: 'B2' } }),
  )
  expect(list.map((n) => n.text)).toEqual(['No-ball, FOUR.', 'Free hit. 1 run. OUT! A 1 run out by B 2, for 5 (2).'])
  expect(balls(ball({ wicket: { kind: 'caught', out: 'A1', fielder: 'B1' } }))[0]).toMatchObject({
    wicket: true,
    text: 'OUT! A 1 caught and bowled by B 1, for 0 (1).',
  })
})

test('adds a line after each over and starts a new list for each innings', () => {
  const over = Array.from({ length: 6 }, () => ball())
  const lists = commentary(setup, [
    start,
    ...over,
    { type: 'endInnings' },
    { type: 'start', striker: 'B1', nonStriker: 'B2', bowler: 'A1' },
    ball(),
  ])
  expect(lists.map((l) => l.length)).toEqual([7, 1])
  expect(lists[0].at(-1)).toMatchObject({ type: 'over', over: 1, runs: 0, score: '0/0 (1.0)' })
})
