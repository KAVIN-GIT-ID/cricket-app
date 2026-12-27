import type { Innings } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { BallChip } from './BallChip'
import { nameIn } from './names'

export function OversList({ info, innings }: { info: MatchInfo; innings: Innings }) {
  const overs = innings.overs.map((o, n) => ({ ...o, number: n + 1 })).toReversed()
  return (
    <ol className="divide-y divide-line px-4">
      {overs.map((o) => (
        <li key={o.number} className="py-3">
          <p className="mb-2 flex justify-between">
            <span>
              <b>Over {o.number}</b> <span className="text-soft">{nameIn(info, o.bowler)}</span>
            </span>
            <b className="tabular-nums">{o.runs}</b>
          </p>
          <div className="flex min-h-8 flex-wrap gap-1.5">
            {o.balls.map((b, k) => (
              <BallChip key={k} label={b} />
            ))}
          </div>
        </li>
      ))}
    </ol>
  )
}
