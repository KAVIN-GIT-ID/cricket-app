import { winRate } from '../../../shared/stats'
import lion from '../../assets/lion.webp'
import { PageStatus } from '../../components/feedback'
import { dayText, percent } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { PageLayout } from '../../components/PageLayout'
import { Section } from '../../components/Section'
import { AccountButton } from '../auth/AccountDetails'
import { useIsScorer } from '../auth/authApi'
import { ImportButton } from '../history/ImportButton'
import { boardById, rank } from '../players/boards'
import { useDashboard } from './dashboardApi'
import { MonthChart } from './MonthChart'
import { Opponents } from './Opponents'
import { Partnerships } from './Partnerships'
import { ScoreChart } from './ScoreChart'
import { TopperCard } from './TopperCard'
import { WinPanels } from './WinPanels'

const LEADERS = [
  { id: 'runs', title: 'Most runs' },
  { id: 'wickets', title: 'Most wickets' },
  { id: 'catches', title: 'Most catches' },
  { id: 'mvp', title: 'Most valuable' },
]
const MORE_LEADERS = [
  { id: 'high', title: 'Highest score' },
  { id: 'batSr', title: 'Best strike rate' },
  { id: 'sixes', title: 'Most sixes' },
  { id: 'fours', title: 'Most fours' },
  { id: 'best', title: 'Best bowling' },
  { id: 'economy', title: 'Best economy' },
]

export function TeamPage() {
  const { data, stats, error, refetch } = useDashboard()
  const scorer = useIsScorer()
  if (!data || !stats) return <PageStatus what="team stats" error={error} onRetry={refetch} />
  if (!data.team)
    return (
      <PageLayout title="Team">
        <p className="mb-4">
          No team data yet.{scorer ? ' Import your team file to begin.' : ' Ask your scorer to import it.'}
        </p>
        {scorer && <ImportButton />}
      </PageLayout>
    )
  const { overall } = stats
  const toppers = (list: typeof LEADERS, small?: boolean) =>
    list.map(({ id, title }, n) => {
      const board = boardById(id)
      const [best] = rank(stats.players, board)
      return (
        best && (
          <li key={id} className="min-w-0">
            <TopperCard
              player={best}
              title={title}
              figure={board.text(best.totals)}
              detail={id === 'mvp' ? `${best.totals.matches} matches` : board.detail(best.totals)}
              order={small ? LEADERS.length + n : n}
              small={small}
            />
          </li>
        )
      )
    })
  return (
    <>
      <header className="relative isolate overflow-hidden pt-[calc(1.5rem+env(safe-area-inset-top))] pb-5 text-white bg-stadium lg:py-6">
        <img
          src={lion}
          alt=""
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[190%] max-w-none -translate-1/2 opacity-12"
        />
        <div className="wide lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl title sm:text-4xl">{data.team.name}</h1>
            <AccountButton className="-mr-2 lg:hidden" />
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 lg:mt-0 lg:gap-12">
            <p>
              <span className="text-5xl figure lg:text-6xl">{percent(winRate(overall))}</span>
              <span className="mt-1.5 block text-sm text-chalk">
                won: {overall.won} of {overall.played} matches{overall.tied ? `, ${overall.tied} tied` : ''}
              </span>
            </p>
            <div>
              <p className="mb-1.5 text-sm text-chalk">Latest first</p>
              <p className="flex gap-1">
                {stats.games
                  .filter((g) => g.outcome !== 'none')
                  .slice(0, 5)
                  .map((g) => (
                    <OutcomeBadge key={g.key} short outcome={g.outcome} />
                  ))}
              </p>
            </div>
          </div>
        </div>
      </header>
      <main className="wide pt-5 pb-8 lg:pt-6">
        <Section title="Leaders" note="Pick a player to see their full record">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">{toppers(LEADERS)}</ul>
          <ul className="-mx-4 mt-3 flex snap-x scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 *:w-40 *:shrink-0 *:snap-start sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:*:w-auto xl:grid-cols-6">
            {toppers(MORE_LEADERS, true)}
          </ul>
        </Section>
        <div className="grid gap-x-8 lg:grid-cols-2">
          <Section title="Last 15 scores" note="Pick a match to see its result">
            <ScoreChart games={stats.games} teamName={data.team.name} />
          </Section>
          <Section title="Month by month" note="One block is one match">
            <MonthChart months={stats.months} />
          </Section>
        </div>
        {stats.partnerships.length > 0 && (
          <Section
            title="Best partnerships"
            note={data.snapshot ? `From STUMPS, up to ${dayText(data.snapshot.asOf)}` : undefined}
          >
            <Partnerships list={stats.partnerships.slice(0, 5)} players={stats.players} />
          </Section>
        )}
        <Section title="How we win">
          <WinPanels stats={stats} />
        </Section>
        <Opponents list={stats.opponents} />
      </main>
    </>
  )
}
