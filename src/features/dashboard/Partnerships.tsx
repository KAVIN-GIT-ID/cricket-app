import type { Partnership, PlayerStats } from '../../../shared/stats'
import { Avatar } from '../../components/Avatar'

/** The best stands, each with both batters and how the runs were shared. */
export const Partnerships = ({ list, players }: { list: Partnership[]; players: PlayerStats[] }) => (
  <ol className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 *:w-64 *:shrink-0 *:snap-start sm:-mx-6 sm:scroll-px-6 sm:px-6 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0 xl:*:w-auto">
    {list.map((p, n) => {
      const extras = p.total - p.runs[0] - p.runs[1]
      return (
        <li key={n} className="rounded-xl border border-line bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p>
              <b className="text-4xl figure">{p.total}</b>
              <span className="block text-sm text-soft">{p.balls} balls</span>
            </p>
            <div className="flex -space-x-3 *:ring-3 *:ring-white">
              {p.names.map((name, i) => (
                <Avatar key={i} player={players.find((q) => q.name === name) ?? { id: '', name, photo: null }} />
              ))}
            </div>
          </div>
          <div aria-hidden className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-line">
            <span className="bg-board" style={{ width: `${(p.runs[0] / p.total) * 100}%` }} />
            <span className="bg-lamp" style={{ width: `${(p.runs[1] / p.total) * 100}%` }} />
          </div>
          <dl className="mt-2.5 space-y-0.5 text-sm">
            <Share name={p.names[0]} runs={p.runs[0]} dot="bg-board" />
            <Share name={p.names[1]} runs={p.runs[1]} dot="bg-lamp" />
            {extras > 0 && <Share name="Extras" runs={extras} dot="bg-line" />}
          </dl>
        </li>
      )
    })}
  </ol>
)

const Share = ({ name, runs, dot }: { name: string; runs: number; dot: string }) => (
  <div className="flex items-center gap-2">
    <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${dot}`} />
    <dt className="min-w-0 flex-1 truncate">{name}</dt>
    <dd className="font-semibold tabular-nums">{runs}</dd>
  </div>
)
