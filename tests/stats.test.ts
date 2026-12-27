import { expect, it } from 'vitest'
import { replay } from '../shared/scoring'
import {
  addTotals,
  battingAverage,
  bowlPoints,
  buildDashboard,
  economy,
  emptyTotals,
  matchStats,
} from '../shared/stats'
import type { Ball, EventBody, MatchSetup, PastMatch } from '../shared/types'

const side = (k: string) => ({
  id: k,
  name: k.toUpperCase(),
  players: [1, 2, 3].map((n) => ({ id: k + n, name: k + n })),
})
const setup: MatchSetup = { overs: 1, freeHit: true, battingFirst: 0, tossWonBy: 0, sides: [side('a'), side('b')] }
const ball = (p: Partial<Ball> = {}): Ball => ({ type: 'ball', delivery: 'legal', bat: 0, wd: 0, b: 0, lb: 0, ...p })
const events: EventBody[] = [
  { type: 'start', striker: 'a1', nonStriker: 'a2', bowler: 'b1' },
  ball({ bat: 4 }),
  ball({ delivery: 'wd' }),
  ball({ wicket: { kind: 'caught', out: 'a1', fielder: 'b2' } }),
  { type: 'batter', id: 'a3' },
  ball({ bat: 6 }),
  ...[0, 0, 0].map((bat) => ball({ bat })),
  { type: 'start', striker: 'b1', nonStriker: 'b2', bowler: 'a1' },
  ball({ bat: 6 }),
  ball({ bat: 6 }),
]
const stats = matchStats(setup, replay(setup, events))

it('turns a finished match into player figures', () => {
  const [a, b] = stats.players
  expect(a.a1.totals).toMatchObject({
    matches: 1,
    inns: 1,
    outs: 1,
    runs: 4,
    balls: 2,
    fours: 1,
    high: 4,
    highNotOut: false,
  })
  expect(a.a3).toMatchObject({ totals: { runs: 6, outs: 0, highNotOut: true }, form: { bat: ['6*'] } })
  expect(b.b1.totals).toMatchObject({
    bowlInns: 1,
    wickets: 1,
    bowled: 6,
    conceded: 11,
    dots: 4,
    bestWickets: 1,
    bestRuns: 11,
  })
  expect(b.b2.totals.catches).toBe(1)
  expect(stats).toMatchObject({ winner: 1, battedFirst: 0, tossWonBy: 0 })
})

it('gives no winner to an abandoned match', () => {
  expect(matchStats(setup, replay(setup, [...events.slice(0, 3), { type: 'abandon' }])).winner).toBeNull()
})

it('adds totals, keeping the best score and best bowling', () => {
  const x = { ...emptyTotals(), runs: 50, outs: 2, high: 40, bowlInns: 1, bestWickets: 2, bestRuns: 20 }
  const y = {
    ...emptyTotals(),
    runs: 40,
    outs: 0,
    high: 40,
    highNotOut: true,
    bowlInns: 1,
    bestWickets: 2,
    bestRuns: 9,
  }
  const sum = addTotals(x, y)
  expect(sum).toMatchObject({ runs: 90, high: 40, highNotOut: true, bestWickets: 2, bestRuns: 9 })
  expect(battingAverage(sum)).toBe(45)
  expect(economy(sum)).toBeNull()
  expect(addTotals(emptyTotals(), { ...emptyTotals(), bowlInns: 1, bestRuns: 30 }).bestRuns).toBe(30)
  expect(bowlPoints({ ...emptyTotals(), wickets: 5, threes: 1, fives: 1 })).toBe(12)
})

it('combines old results with matches scored in the app', () => {
  const old = (playedOn: string, result: string, us: string, them: string): PastMatch => ({
    playedOn,
    result,
    stage: '',
    format: 'T20',
    ground: '',
    tournament: '',
    finished: true,
    sides: [
      { name: 'B', score: them },
      { name: 'A', score: us },
    ],
  })
  const d = buildDashboard({
    team: { id: 'a', name: 'A', players: setup.sides[0].players },
    snapshot: {
      asOf: '2026-01-01',
      players: {
        a1: {
          totals: { ...emptyTotals(), matches: 10, runs: 100, high: 30 },
          form: { bat: ['1', '2', '3', '4', '5'], bowl: [] },
        },
      },
      partnerships: [],
      toss: { matches: 3, won: 1, batFirst: 1, bowlFirst: 0 },
    },
    past: [
      old('2025-12-20', 'A won by 5 runs', '100/3 (10)', '95/8 (10)'),
      old('2025-10-01', 'B won by 2 wickets', '80/9 (10)', '81/8 (9)'),
      old('2025-09-01', '', '', '50/1 (5)'),
    ],
    played: [
      {
        id: 'm',
        playedOn: '2026-01-05',
        us: 0,
        opponent: 'b',
        result: '',
        stats: { ...stats, players: stats.players[0] },
      },
    ],
  })
  expect(d.overall).toEqual({ played: 3, won: 1, lost: 2, tied: 0 })
  expect(d.battingFirst.played).toBe(3)
  expect(d.scored).toEqual({ high: 100, low: 11 })
  expect(d.opponents).toHaveLength(1)
  expect(d.months.map((m) => `${m.month}:${m.played}`)).toEqual(['2025-10:1', '2025-11:0', '2025-12:1', '2026-01:1'])
  expect(d.toss).toEqual({ matches: 4, won: 2, batFirst: 2, bowlFirst: 0 })
  expect(d.players[0]).toMatchObject({ totals: { matches: 11, runs: 104 }, form: { bat: ['4', '1', '2', '3', '4'] } })
  expect(d.games).toHaveLength(4)
})
