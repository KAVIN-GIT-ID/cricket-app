import { useState } from 'react'
import { Link } from 'react-router'
import type { PlayerStats } from '../../../shared/stats'
import { Avatar } from '../../components/Avatar'
import { Chips } from '../../components/Chips'
import { Panel } from '../../components/Panel'
import { boardById, rank } from '../players/boards'

const OPTIONS = [
  { value: 'runs', label: 'Runs' },
  { value: 'wickets', label: 'Wickets' },
  { value: 'catches', label: 'Catches' },
  { value: 'sixes', label: 'Sixes' },
  { value: 'fours', label: 'Fours' },
  { value: 'mvp', label: 'Points' },
]

/** The top five in one ranking at a time. */
export function Leaderboard({ players, className }: { players: PlayerStats[]; className?: string }) {
  const [id, setId] = useState('runs')
  const board = boardById(id)
  const top = rank(players, board).slice(0, 5)
  const most = top[0] ? (board.value(top[0].totals) ?? 1) : 1
  return (
    <Panel
      title="Top five"
      className={className}
      action={
        <Link
          to="/players"
          className="-my-2 inline-flex min-h-11 items-center px-1 text-sm font-semibold text-name underline"
        >
          All rankings
        </Link>
      }
    >
      <Chips label="Ranking" options={OPTIONS} value={id} onChange={setId} />
      <ol className="mt-2">
        {top.map((p, n) => (
          <li key={n}>
            <Link
              to={`/players/${p.id}`}
              className="flex min-h-12 items-center gap-3 rounded-xl px-2 py-1 hover:bg-field sm:gap-4"
            >
              <span className={`w-5 shrink-0 text-center text-lg figure ${n ? 'text-soft' : 'text-us'}`}>{n + 1}</span>
              <Avatar player={p} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-semibold">{p.name}</span>
                  <span className="hidden shrink-0 text-xs text-soft sm:block">{board.detail(p.totals)}</span>
                </span>
                <span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-line">
                  <span
                    className={`block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${n ? 'bg-ink/80' : 'bg-accent'}`}
                    style={{ width: `${((board.value(p.totals) ?? 0) / most) * 100}%` }}
                  />
                </span>
              </span>
              <b className="w-12 shrink-0 text-right text-xl figure">{board.text(p.totals)}</b>
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
