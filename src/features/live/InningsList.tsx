import { type ReactNode, useState } from 'react'
import { type Innings, type MatchState, battingSide, oversText } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { ChevronIcon } from '../../components/icons'

/** Each innings opens under its own score. The latest one starts open. */
export function InningsList({
  info,
  state,
  openAll,
  children,
}: {
  info: MatchInfo
  state: MatchState
  /** Shows every innings at once, side by side where they fit. */
  openAll?: boolean
  children: (innings: Innings, index: number) => ReactNode
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const open = picked ?? state.innings.length - 1
  if (!state.innings.length)
    return <p className="p-4 text-soft">Play hasn't started. The score will appear here ball by ball.</p>
  const list = state.innings.map((i, n) => (
    <section key={n} className="min-w-0 border-b border-line bg-white lg:overflow-hidden lg:rounded-lg lg:border">
      <h2>
        <button
          aria-expanded={openAll || open === n}
          disabled={openAll}
          onClick={() => setPicked(open === n ? -1 : n)}
          className="flex min-h-14 w-full items-center gap-2 px-4 text-left font-semibold"
        >
          <span className="mr-auto min-w-0 truncate">{battingSide(info, i).name}</span>
          <span className="text-lg tabular-nums">
            {i.runs}/{i.wickets}
          </span>
          <span className="text-sm font-normal text-soft tabular-nums">({oversText(i.legal)} Ov)</span>
          {!openAll && <ChevronIcon up={open === n} />}
        </button>
      </h2>
      {(openAll || open === n) && children(i, n)}
    </section>
  ))
  return <div className={`lg:grid lg:items-start lg:gap-4 ${openAll ? '2xl:grid-cols-2' : ''}`}>{list}</div>
}
