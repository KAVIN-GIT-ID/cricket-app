import { BALLS_PER_OVER, type MatchState, oversText, plural, runRate } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { BallChip } from './BallChip'
import { FigureColumns } from './FigureColumns'
import { nameIn } from './names'

/** This over, the run rates, and who is batting and bowling now. */
export function LiveStrip({ info, state }: { info: MatchInfo; state: MatchState }) {
  const i = state.innings.at(-1)
  const over = i?.overs.at(-1)
  if (!i || i.closed || !over) return null
  const left = info.overs * BALLS_PER_OVER - i.legal
  const needed = state.innings.length === 2 && left > 0 && ` | RRR: ${runRate(state.target! - i.runs, left)}`
  const bowlers = [
    ...new Set(
      i.overs
        .slice(-2)
        .toReversed()
        .map((o) => o.bowler),
    ),
  ]
  return (
    <div className="border-t border-line bg-sheet py-3">
      <p className="flex justify-between gap-3 px-4 text-sm font-semibold">
        <span>
          {plural(over.runs, 'run')} {i.bowler ? 'this over' : 'last over'}
        </span>
        <span className="tabular-nums">
          CRR: {runRate(i.runs, i.legal)}
          {needed}
        </span>
      </p>
      <div className="mt-2.5 flex min-h-8 flex-wrap items-center gap-2 px-4">
        {over.balls.map((b, n) => (
          <BallChip key={n} label={b} />
        ))}
        {i.freeHit ? (
          <span className="ml-auto rounded-sm bg-accent px-2 py-0.5 font-semibold text-white">Free hit</span>
        ) : (
          <span className="ml-auto text-sm text-soft tabular-nums">
            Partnership {i.partnership.runs} ({i.partnership.balls})
          </span>
        )}
      </div>
      <div className="mt-3 border-t border-line pt-3">
        <FigureColumns
          batters={[i.striker, i.nonStriker].flatMap((id, n) => {
            const b = i.batters.find((x) => x.id === id)
            return b
              ? [{ id: b.id, name: `${nameIn(info, b.id)}${n === 0 ? ' *' : ''}`, value: `${b.runs}(${b.balls})` }]
              : []
          })}
          bowlers={bowlers.map((id) => {
            const w = i.bowlers.find((x) => x.id === id)!
            return {
              id,
              name: `${nameIn(info, id)}${id === i.bowler ? ' *' : ''}`,
              value: `${oversText(w.balls)}-${w.maidens}-${w.runs}-${w.wickets}`,
              faded: id !== i.bowler,
            }
          })}
        />
      </div>
    </div>
  )
}
