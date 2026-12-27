import {
  type Totals,
  battingAverage,
  battingStrikeRate,
  bowlPoints,
  bowlingAverage,
  economy,
  fieldPoints,
  mvpPoints,
} from '../../../shared/stats'
import { decimal } from '../../components/format'

export type Group = 'bat' | 'bowl' | 'field' | 'mvp'
export type Board = {
  id: string
  group: Group
  label: string
  value: (t: Totals) => number | null
  text: (t: Totals) => string
  /** A second figure that puts the first in context. */
  detail: (t: Totals) => string
  lowIsGood?: boolean
  /** Rates need enough innings to be fair. */
  needs?: 'inns' | 'bowlInns'
}

export const MIN_INNINGS = 5
export const highText = (t: Totals) => (t.inns ? `${t.high}${t.highNotOut ? '*' : ''}` : '–')
export const bestText = (t: Totals) => (t.bowlInns ? `${t.bestWickets}/${t.bestRuns}` : '–')

const whole = (group: Group, id: keyof Totals, label: string, detail: Board['detail']): Board => ({
  id,
  group,
  label,
  detail,
  value: (t) => Number(t[id]),
  text: (t) => String(t[id]),
})
const inns = (t: Totals) => `${t.inns} inns`
const runs = (t: Totals) => `${t.runs} runs`
const wickets = (t: Totals) => `${t.wickets} wkts`

export const BOARDS: Board[] = [
  whole('bat', 'runs', 'Runs', (t) => `${t.inns} inns, avg ${decimal(battingAverage(t))}`),
  {
    id: 'batAvg',
    group: 'bat',
    label: 'Average',
    value: battingAverage,
    text: (t) => decimal(battingAverage(t)),
    detail: runs,
    needs: 'inns',
  },
  {
    id: 'batSr',
    group: 'bat',
    label: 'Strike rate',
    value: battingStrikeRate,
    text: (t) => decimal(battingStrikeRate(t)),
    detail: runs,
    needs: 'inns',
  },
  {
    id: 'high',
    group: 'bat',
    label: 'High score',
    value: (t) => t.high + (t.highNotOut ? 0.5 : 0),
    text: highText,
    detail: inns,
  },
  whole('bat', 'sixes', 'Sixes', inns),
  whole('bat', 'fours', 'Fours', inns),
  whole('bat', 'fifties', '50s', inns),
  whole('bat', 'thirties', '30s', inns),
  whole('bat', 'ducks', 'Ducks', inns),
  whole('bowl', 'wickets', 'Wickets', (t) => `${t.bowlInns} inns, avg ${decimal(bowlingAverage(t))}`),
  {
    id: 'economy',
    group: 'bowl',
    label: 'Economy',
    value: economy,
    text: (t) => decimal(economy(t)),
    detail: wickets,
    lowIsGood: true,
    needs: 'bowlInns',
  },
  {
    id: 'bowlAvg',
    group: 'bowl',
    label: 'Average',
    value: bowlingAverage,
    text: (t) => decimal(bowlingAverage(t)),
    detail: wickets,
    lowIsGood: true,
    needs: 'bowlInns',
  },
  {
    id: 'best',
    group: 'bowl',
    label: 'Best',
    value: (t) => t.bestWickets - t.bestRuns / 1000,
    text: bestText,
    detail: wickets,
  },
  whole('bowl', 'threes', '3 wickets', wickets),
  whole('bowl', 'dots', 'Dot balls', (t) => `${t.bowled} balls`),
  whole('bowl', 'maidens', 'Maidens', (t) => `${t.bowled} balls`),
  whole('field', 'catches', 'Catches', (t) => `${t.matches} matches`),
  whole('field', 'runouts', 'Run outs', (t) => `${t.matches} matches`),
  whole('field', 'stumpings', 'Stumpings', (t) => `${t.matches} matches`),
  {
    id: 'mvp',
    group: 'mvp',
    label: 'Points',
    value: mvpPoints,
    text: (t) => decimal(mvpPoints(t)),
    detail: (t) => `bat ${decimal(t.batPoints)}, bowl ${bowlPoints(t)}, field ${fieldPoints(t)}`,
  },
]

/** Figures shown beside a ranking. They are not rankings themselves. */
export type Fact = { full: string; text: (t: Totals) => string }
const FACT = {
  matches: { full: 'Matches', text: (t) => String(t.matches) },
  inns: { full: 'Innings', text: (t) => String(t.inns) },
  bowlInns: { full: 'Innings', text: (t) => String(t.bowlInns) },
  bat: { full: 'Batting', text: (t) => decimal(t.batPoints) },
  bowl: { full: 'Bowling', text: (t) => String(bowlPoints(t)) },
  field: { full: 'Fielding', text: (t) => String(fieldPoints(t)) },
} satisfies Record<string, Fact>

export const GROUP_FACTS: Record<Group, Fact[]> = {
  bat: [FACT.matches, FACT.inns],
  bowl: [FACT.matches, FACT.bowlInns],
  field: [FACT.matches],
  mvp: [FACT.matches, FACT.bat, FACT.bowl, FACT.field],
}
const SHOWN: Record<Group, string[]> = {
  bat: ['runs', 'batAvg', 'batSr'],
  bowl: ['wickets', 'economy', 'bowlAvg'],
  field: ['catches', 'runouts'],
  mvp: [],
}
/** Up to three figures for a card, leaving out the one it is ranked by. */
export const factsFor = (board: Board): Fact[] =>
  board.group === 'mvp'
    ? [FACT.bat, FACT.bowl, FACT.field]
    : [
        FACT.matches,
        ...SHOWN[board.group]
          .filter((id) => id !== board.id)
          .slice(0, 2)
          .map((id) => ({ full: boardById(id).label, text: boardById(id).text })),
      ]

export function rank<P extends { totals: Totals }>(players: P[], b: Board): P[] {
  return players
    .filter((p) =>
      b.needs ? p.totals[b.needs] >= MIN_INNINGS && b.value(p.totals) !== null : (b.value(p.totals) ?? 0) > 0,
    )
    .toSorted((x, y) => ((b.value(y.totals) ?? 0) - (b.value(x.totals) ?? 0)) * (b.lowIsGood ? -1 : 1))
}
export const boardById = (id: string) => BOARDS.find((b) => b.id === id)!
