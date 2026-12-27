import { type Totals, bowlPoints, fieldPoints } from '../../../shared/stats'
import { decimal } from '../../components/format'
import { BOARDS, type Board } from './boards'

type SideKey = 'a' | 'b'
export type Line = {
  label: string
  value: (t: Totals, side: SideKey) => number | null
  text: (t: Totals, side: SideKey) => string
  lowIsGood?: boolean
  /** Counts such as innings, where more is not better. */
  neutral?: boolean
}

const count = (label: string, value: (t: Totals) => number, rest: Partial<Line> = {}): Line => ({
  label,
  value,
  text: (t) => String(value(t)),
  ...rest,
})
const boards = (group: Board['group']): Line[] =>
  BOARDS.filter((b) => b.group === group).map((b) => ({
    label: b.label,
    // Nobody has a best or a high score before their first innings.
    value: (t) => ((group === 'bat' && !t.inns) || (group === 'bowl' && !t.bowlInns) ? null : b.value(t)),
    text: b.text,
    // A ranking of ducks lists the most, but fewer is better.
    lowIsGood: b.lowIsGood || b.id === 'ducks',
  }))

export const compareLines = (ratingA: number | null, ratingB: number | null): { title: string; lines: Line[] }[] => {
  const rating = (side: SideKey) => (side === 'a' ? ratingA : ratingB)
  return [
    {
      title: 'Overall',
      lines: [
        count('Matches', (t) => t.matches, { neutral: true }),
        { label: 'Power rating', value: (_, s) => rating(s), text: (_, s) => decimal(rating(s), 0) },
        ...boards('mvp').map((l) => ({ ...l, label: 'MVP points' })),
        { label: 'Batting points', value: (t) => t.batPoints, text: (t) => decimal(t.batPoints) },
        count('Bowling points', bowlPoints),
        count('Fielding points', fieldPoints),
      ],
    },
    { title: 'Fielding', lines: boards('field') },
    { title: 'Batting', lines: [count('Innings', (t) => t.inns, { neutral: true }), ...boards('bat')] },
    { title: 'Bowling', lines: [count('Innings', (t) => t.bowlInns, { neutral: true }), ...boards('bowl')] },
  ]
}

/** Null for a draw, or when either player has no figure to compare. */
export function leads(line: Line, a: Totals, b: Totals): SideKey | null {
  const [x, y] = [line.value(a, 'a'), line.value(b, 'b')]
  if (line.neutral || x === null || y === null || x === y) return null
  return x > y !== !!line.lowIsGood ? 'a' : 'b'
}
