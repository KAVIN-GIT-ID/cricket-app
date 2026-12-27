import { useMemo, useState } from 'react'
import { type Note, commentary } from '../../../shared/commentary'
import type { MatchState } from '../../../shared/scoring'
import { plural } from '../../../shared/scoring'
import type { MatchEvent, MatchInfo } from '../../../shared/types'
import { BallChip } from './BallChip'
import { InningsList } from './InningsList'
import { LiveStrip } from './LiveStrip'
import { OversList } from './OversList'

const FILTERS = ['Full', 'Overs', 'Wickets', 'Boundary'] as const
type Filter = (typeof FILTERS)[number]

export function Commentary({ info, state, events }: { info: MatchInfo; state: MatchState; events: MatchEvent[] }) {
  const [filter, setFilter] = useState<Filter>('Full')
  const notes = useMemo(() => commentary(info, events), [info, events])
  return (
    <div className="pb-20 lg:pb-0">
      <InningsList info={info} state={state}>
        {(innings, n) => (
          <>
            {n === state.innings.length - 1 && <LiveStrip info={info} state={state} />}
            {filter === 'Overs' ? (
              <OversList info={info} innings={innings} />
            ) : (
              <Feed notes={notes[n] ?? []} filter={filter} />
            )}
          </>
        )}
      </InningsList>
      <div
        role="group"
        aria-label="Show"
        className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] mx-auto flex w-fit rounded-xl bg-sheet p-1 shadow-xl ring-1 ring-line lg:sticky lg:bottom-6 lg:mt-6"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
            className="min-h-11 rounded-xl px-3.5 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-white"
          >
            {f}
          </button>
        ))}
      </div>
    </div>
  )
}

function Feed({ notes, filter }: { notes: Note[]; filter: Filter }) {
  const shown = notes.filter(
    (n) => filter === 'Full' || (n.type === 'ball' && (filter === 'Wickets' ? n.wicket : n.boundary)),
  )
  if (!shown.length)
    return (
      <p className="p-4 text-soft">
        {filter === 'Wickets'
          ? 'No wickets yet.'
          : filter === 'Boundary'
            ? 'No boundaries yet.'
            : 'No balls bowled yet.'}
      </p>
    )
  return (
    <ol className="px-4">
      {shown.toReversed().map((n) =>
        n.type === 'over' ? (
          <li key={n.key} className="-mx-4 flex justify-between gap-3 bg-field px-4 py-2.5 text-sm font-semibold">
            <span>
              End of over {n.over}: {plural(n.runs, 'run')}
            </span>
            <span className="tabular-nums">{n.score}</span>
          </li>
        ) : (
          <li key={n.key} className="flex gap-4 border-b border-line py-3.5 last:border-0">
            <div className="flex w-12 shrink-0 flex-col items-center gap-1.5">
              <span className="font-semibold tabular-nums">{n.at}</span>
              <BallChip label={n.label} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold break-words">{n.title}</p>
              <p className="mt-1 text-soft">{n.text}</p>
            </div>
          </li>
        ),
      )}
    </ol>
  )
}
