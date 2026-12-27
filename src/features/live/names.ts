import type { Batter } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'

export const nameIn = (info: MatchInfo, id: string | null | undefined) =>
  info.sides.flatMap((s) => s.players).find((p) => p.id === id)?.name ?? ''

export function howOut(info: MatchInfo, b: Batter): string {
  if (b.status === 'in') return 'not out'
  if (b.status === 'retired') return 'retired hurt'
  const { kind, bowler, fielder } = b.dismissal!
  const by = nameIn(info, bowler)
  const f = nameIn(info, fielder)
  switch (kind) {
    case 'bowled':
      return `b ${by}`
    case 'lbw':
      return `lbw b ${by}`
    case 'caught':
      return fielder === bowler ? `c & b ${by}` : f ? `c ${f} b ${by}` : `caught, b ${by}`
    case 'stumped':
      return f ? `st ${f} b ${by}` : `stumped, b ${by}`
    case 'hitwicket':
      return `hit wicket b ${by}`
    case 'runout':
      return f ? `run out (${f})` : 'run out'
    case 'obstructing':
      return 'obstructing the field'
  }
}
