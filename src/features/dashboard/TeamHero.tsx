import { type Dashboard, winRate } from '../../../shared/stats'
import { CricketArt } from '../../components/CricketArt'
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
    <header className="relative isolate overflow-hidden pt-[calc(1.25rem+env(safe-area-inset-top))] pb-5 bg-festival lg:py-5">
      <CricketArt className="top-14 right-0 h-24 sm:top-1 sm:right-20 sm:h-20 lg:top-3 lg:right-[25rem] 2xl:top-0 2xl:right-[28rem] 2xl:h-full" />
      <div className="wide grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl title sm:text-4xl">{name}</h1>
            <AccountButton className="-mr-2 hover:bg-white/15! lg:hidden" />
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
            <p>
              <span className="block w-fit text-5xl figure">{percent(winRate(overall))}</span>
              <span className="mt-1.5 block text-sm text-white/80">
                Won {overall.won} of {overall.played} matches
              </span>
            </p>
            <div className="w-full max-w-xs min-w-0 flex-1 basis-60">
              <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                <span className="bg-[#3ddc97]" style={{ flexGrow: overall.won }} />
                <span className="bg-lamp" style={{ flexGrow: overall.tied }} />
                <span className="bg-white/40" style={{ flexGrow: overall.lost }} />
              </div>
              <p className="mt-2 flex justify-between text-sm text-white/80">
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
              <p className="mb-1.5 text-sm text-white/80">Last five, latest first</p>
              <p className="flex gap-1.5">
                {finished.slice(0, 5).map((g) => (
                  <OutcomeBadge key={g.key} short outcome={g.outcome} />
                ))}
              </p>
            </div>
          </div>
        </div>
        {latest && <ResultCard feature game={latest} teamName={name} />}
      </div>
    </header>
  )
}
