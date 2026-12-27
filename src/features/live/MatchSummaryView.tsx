import { type MatchState, oversText } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { FigureColumns } from './FigureColumns'
import { InningsList } from './InningsList'
import { nameIn } from './names'
import { Scoreboard } from './Scoreboard'

/** The live score, or the best performers once play is over. */
export function MatchSummaryView({ info, state }: { info: MatchInfo; state: MatchState }) {
  const live = state.innings.at(-1)?.closed === false
  return (
    <div className="lg:space-y-4">
      {live && <Scoreboard info={info} state={state} />}
      <InningsList info={info} state={state}>
        {(i) => (
          <div className="border-t border-line py-3">
            <p className="mb-2 grid grid-cols-2 text-sm text-soft">
              <span className="px-4">Top batters</span>
              <span className="px-4">Top bowlers</span>
            </p>
            <FigureColumns
              batters={i.batters
                .toSorted((a, b) => b.runs - a.runs || a.balls - b.balls)
                .slice(0, 3)
                .map((b) => ({ id: b.id, name: nameIn(info, b.id), value: `${b.runs}(${b.balls})` }))}
              bowlers={i.bowlers
                .toSorted((a, b) => b.wickets - a.wickets || a.runs - b.runs)
                .slice(0, 3)
                .map((w) => ({
                  id: w.id,
                  name: nameIn(info, w.id),
                  value: `${w.wickets}/${w.runs} (${oversText(w.balls)})`,
                }))}
            />
          </div>
        )}
      </InningsList>
    </div>
  )
}
