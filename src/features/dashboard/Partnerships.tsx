import { Link } from 'react-router'
import type { Partnership, PlayerStats } from '../../../shared/stats'
import { Avatar } from '../../components/Avatar'

/** The player with this name, or just the name for someone who is no longer in the team. */
export const batterOf = (name: string, players: PlayerStats[]) =>
  players.find((q) => q.name === name) ?? { id: '', name, photo: null }

export const extrasOf = (p: Partnership) => Math.max(0, p.total - p.runs[0] - p.runs[1])

/** The best stands, each with both batters and how the runs were shared. */
export const Partnerships = ({ list, players }: { list: Partnership[]; players: PlayerStats[] }) => (
  <ol className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 py-1 *:w-64 *:shrink-0 *:snap-start sm:-mx-6 sm:scroll-px-6 sm:px-6 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0 xl:*:w-auto">
    {list.map((p, n) => (
      <li key={n}>
        <Link to={`/partnerships/${n + 1}`} className="block h-full card p-4 hover:bg-field">
          <span className="flex items-center justify-between gap-2">
            <span>
              <b className="text-3xl figure">{p.total}</b>
              <span className="block text-sm text-soft">{p.balls} balls</span>
            </span>
            <span className="flex -space-x-3 *:ring-3 *:ring-sheet">
              {p.names.map((name, i) => (
                <Avatar key={i} player={batterOf(name, players)} />
              ))}
            </span>
          </span>
          <RunShare partnership={p} />
        </Link>
      </li>
    ))}
  </ol>
)

/** How the runs of a stand were shared, as a bar and in figures. */
export function RunShare({ partnership: p, percent }: { partnership: Partnership; percent?: boolean }) {
  const extras = extrasOf(p)
  const width = (runs: number) => ({ width: `${(runs / p.total) * 100}%` })
  const rows = [
    { name: p.names[0], runs: p.runs[0], dot: 'bg-ink' },
    { name: p.names[1], runs: p.runs[1], dot: 'bg-us' },
    ...(extras ? [{ name: 'Extras', runs: extras, dot: 'bg-rest' }] : []),
  ]
  return (
    <>
      <span aria-hidden className={`mt-3 flex gap-0.5 overflow-hidden rounded-full bg-rest ${percent ? 'h-3' : 'h-2'}`}>
        <span className="bg-ink" style={width(p.runs[0])} />
        <span className="bg-us" style={width(p.runs[1])} />
      </span>
      <span className={`block ${percent ? 'mt-4 space-y-2' : 'mt-2.5 space-y-0.5 text-sm'}`}>
        {rows.map((r, n) => (
          <span key={n} className="flex items-center gap-2">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${r.dot}`} />
            <span className="min-w-0 flex-1 truncate">{r.name}</span>
            {percent && <span className="text-sm text-soft">{Math.round((r.runs / p.total) * 100)}%</span>}
            <b className={`font-semibold tabular-nums ${percent ? 'w-10 text-right' : ''}`}>{r.runs}</b>
          </span>
        ))}
      </span>
    </>
  )
}
