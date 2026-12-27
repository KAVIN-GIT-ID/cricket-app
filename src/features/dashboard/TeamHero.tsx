import { type Dashboard, winRate } from '../../../shared/stats'
import lion from '../../assets/lion.webp'
import { percent } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { AccountButton } from '../auth/AccountDetails'
import { ResultCard } from '../history/ResultCard'

/** The team's record at a glance, beside its latest match. */
export function TeamHero({ name, stats }: { name: string; stats: Dashboard }) {
  const { overall } = stats
  const finished = stats.games.filter((g) => g.outcome !== 'none')
  const latest = finished[0]
  return (
    <header className="relative isolate overflow-hidden pt-[calc(1.25rem+env(safe-area-inset-top))] pb-6 text-white bg-stadium lg:py-8">
      <img
        src={lion}
        alt=""
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[170%] max-w-none -translate-1/2 opacity-15"
      />
      <div className="wide grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-center xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-4xl title sm:text-5xl xl:text-6xl">{name}</h1>
            <AccountButton className="-mr-2 lg:hidden" />
          </div>
          <div className="mt-5 flex flex-wrap items-end gap-x-10 gap-y-5 lg:mt-7">
            <p>
              <span className="block w-fit text-6xl figure foil lg:text-7xl">{percent(winRate(overall))}</span>
              <span className="mt-1.5 block text-sm text-chalk">
                Won {overall.won} of {overall.played} matches
              </span>
            </p>
            <div className="w-full max-w-sm min-w-0 flex-1 basis-60">
              <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full">
                <span className="bg-ours" style={{ flexGrow: overall.won }} />
                <span className="bg-lamp" style={{ flexGrow: overall.tied }} />
                <span className="bg-theirs" style={{ flexGrow: overall.lost }} />
              </div>
              <p className="mt-2 flex justify-between text-sm text-chalk">
                <span>
                  <b className="text-white">{overall.won}</b> won
                </span>
                {overall.tied > 0 && (
                  <span>
                    <b className="text-white">{overall.tied}</b> tied
                  </span>
                )}
                <span>
                  <b className="text-white">{overall.lost}</b> lost
                </span>
              </p>
            </div>
            <div>
              <p className="mb-1.5 text-sm text-chalk">Last five, latest first</p>
              <p className="flex gap-1.5">
                {finished.slice(0, 5).map((g) => (
                  <OutcomeBadge key={g.key} short outcome={g.outcome} />
                ))}
              </p>
            </div>
          </div>
        </div>
        {latest && <ResultCard feature glass game={latest} teamName={name} />}
      </div>
    </header>
  )
}
