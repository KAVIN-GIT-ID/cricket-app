import { type MatchState, battingSide, oversText } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { LiveStrip } from './LiveStrip'

/** The score now, large enough to read at arm's length. */
export function Scoreboard({ info, state }: { info: MatchInfo; state: MatchState }) {
  const i = state.innings.at(-1)
  const first = state.innings.length === 2 ? state.innings[0] : null
  if (!i) return null
  return (
    <section className="border-b border-line bg-white">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <h2 className="min-w-0 truncate text-lg font-semibold">{battingSide(info, i).name}</h2>
          <p data-score className="shrink-0 tabular-nums">
            <b className="text-4xl font-semibold">
              {i.runs}/{i.wickets}
            </b>{' '}
            <span className="text-soft">
              ({oversText(i.legal)}/{info.overs} Ov)
            </span>
          </p>
        </div>
        {first && (
          <p className="-mt-2 px-4 pb-3 text-soft">
            {battingSide(info, first).name} made {first.runs}/{first.wickets}
          </p>
        )}
        <LiveStrip info={info} state={state} />
      </div>
    </section>
  )
}
