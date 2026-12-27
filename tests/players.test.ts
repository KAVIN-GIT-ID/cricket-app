import { expect, it } from 'vitest'
import { type PlayerStats, type Totals, buildDashboard, emptyTotals, oversOf, powerRating } from '../shared/stats'
import { compareLines, leads } from '../src/features/players/compare'

const totals = (t: Partial<Totals>): Totals => ({ ...emptyTotals(), ...t })
const player = (id: string, t: Partial<Totals>): PlayerStats => ({
  id,
  name: id,
  photo: null,
  profile: null,
  totals: totals(t),
  form: { bat: [], bowl: [] },
})

it('rates players by MVP points per match against the best in the team', () => {
  const best = player('best', { matches: 10, batPoints: 40 })
  const half = player('half', { matches: 20, batPoints: 40 })
  const fresh = player('fresh', { matches: 4, batPoints: 100 })
  const team = [best, half, fresh]
  expect(team.map((p) => powerRating(p, team))).toEqual([100, 50, null])
  expect(powerRating(player('none', { matches: 9 }), [player('none', { matches: 9 })])).toBeNull()
})

it('picks the better figure, where lower can be better', () => {
  const lines = compareLines(80, null).flatMap((g) => g.lines.map((l) => ({ ...l, label: `${g.title} ${l.label}` })))
  const a = totals({ matches: 9, inns: 5, runs: 100, ducks: 2, bowlInns: 5, bowled: 60, conceded: 50, wickets: 5 })
  const b = totals({ matches: 5, inns: 5, runs: 90, ducks: 1, bowlInns: 5, bowled: 60, conceded: 60, wickets: 5 })
  const lead = (label: string, y = b) =>
    leads(
      lines.find((l) => l.label === label)!,
      a,
      y,
    )
  expect(lead('Batting Runs')).toBe('a')
  expect(lead('Batting Ducks')).toBe('b')
  expect(lead('Bowling Economy')).toBe('a')
  expect(lead('Bowling Wickets')).toBeNull()
  expect(lead('Overall Matches')).toBeNull()
  expect(lead('Overall Power rating')).toBeNull()
  // Someone who never batted has not avoided a duck.
  expect(lead('Batting Ducks', totals({}))).toBeNull()
})

it('keeps the details of an older match and turns overs into a number', () => {
  const [game] = buildDashboard({
    team: { id: 't', name: 'Lions', players: [] },
    snapshot: null,
    played: [],
    past: [
      {
        playedOn: '2026-01-02',
        stage: 'Final',
        format: 'T20',
        ground: 'Park',
        tournament: '',
        finished: true,
        sides: [
          { name: 'Tigers', score: '90/10 (14.3)' },
          { name: 'Lions', score: '91/2 (10)' },
        ],
        result: 'Lions won by 8 wickets',
      },
    ],
  }).games
  expect(game.past).toEqual({ stage: 'Final', format: 'T20', ground: 'Park', tournament: '', overs: ['10', '14.3'] })
  expect(oversOf('14.3')).toBe(14.5)
})
