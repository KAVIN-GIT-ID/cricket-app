import { useState } from 'react'
import { Link } from 'react-router'
import { type Dashboard, type Tally, winRate } from '../../../shared/stats'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { FigureList } from '../../components/FigureList'
import { dayText, percent } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { PageLayout } from '../../components/PageLayout'
import { Section } from '../../components/Section'
import { StatsTable } from '../../components/StatsTable'
import { AccountButton } from '../auth/AccountDetails'
import { useIsScorer } from '../auth/authApi'
import { ImportButton } from '../history/ImportButton'
import { boardById, rank } from '../players/boards'
import { useDashboard } from './dashboardApi'
import { MonthChart } from './MonthChart'
import { ScoreChart } from './ScoreChart'

const LEADERS = [
  { id: 'runs', title: 'Most runs' },
  { id: 'wickets', title: 'Most wickets' },
  { id: 'catches', title: 'Most catches' },
  { id: 'mvp', title: 'Most valuable' },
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
  const { overall, scored, conceded, toss } = stats
  return (
    <>
      <header className="pt-[calc(1.5rem+env(safe-area-inset-top))] pb-5 text-white bg-stadium lg:py-10">
        <div className="wide lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-4xl font-semibold lg:text-6xl">{data.team.name}</h1>
            <AccountButton className="-mr-2 lg:hidden" />
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 lg:mt-0 lg:gap-12">
            <p>
              <span className="text-6xl leading-none font-semibold tabular-nums">{percent(winRate(overall))}</span>
              <span className="mt-1 block text-chalk">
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
      <main className="wide pt-6 pb-8 lg:pt-8">
        <Section title="Leaders">
          <ul className="grid grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4">
            {LEADERS.map(({ id, title }) => {
              const board = boardById(id)
              const [best] = rank(stats.players, board)
              return (
                <li key={id} className="min-w-0">
                  {best && (
                    <Link
                      to={`/players/${best.id}`}
                      className="flex h-full flex-col gap-3 rounded-xl border border-line bg-white p-4 hover:bg-field active:bg-field sm:flex-row sm:items-center sm:gap-4"
                    >
                      <Avatar player={best} size="lg" />
                      <span className="min-w-0">
                        <span className="block text-sm text-soft">{title}</span>
                        <span className="block text-3xl font-semibold tabular-nums">{board.text(best.totals)}</span>
                        <span className="block truncate font-semibold">{best.name}</span>
                      </span>
                    </Link>
                  )}
                </li>
              )
            })}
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
        <div className="grid gap-x-8 lg:grid-cols-2 2xl:grid-cols-3">
          <div className="min-w-0">
            <Section title="Batting first or chasing">
              <div className="rounded-lg border border-line bg-white px-4 pt-4 pb-1">
                <SplitRow label="Batting first" tally={stats.battingFirst} />
                <SplitRow label="Chasing" tally={stats.chasing} />
              </div>
            </Section>
            <Section title="Scores and toss">
              <FigureList
                items={[
                  { label: 'Highest', value: scored?.high ?? '–' },
                  { label: 'Lowest', value: scored?.low ?? '–' },
                  { label: 'Most conceded', value: conceded?.high ?? '–' },
                  { label: 'Tosses won', value: `${toss.won}/${toss.matches}` },
                  { label: 'Chose to bat', value: toss.batFirst },
                  { label: 'Chose to bowl', value: toss.bowlFirst },
                ]}
              />
            </Section>
          </div>
          <Opponents list={stats.opponents} />
          {stats.partnerships.length > 0 && (
            <Section
              title="Best partnerships"
              note={data.snapshot ? `From STUMPS, up to ${dayText(data.snapshot.asOf)}` : undefined}
            >
              <ol className="divide-y divide-line rounded-lg border border-line bg-white">
                {stats.partnerships.slice(0, 5).map((p, n) => (
                  <li key={n} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span>
                      <b>{p.names[0]}</b> {p.runs[0]}, <b>{p.names[1]}</b> {p.runs[1]}
                    </span>
                    <span className="shrink-0 text-right">
                      <b className="text-xl font-semibold tabular-nums">{p.total}</b>{' '}
                      <span className="text-sm text-soft">({p.balls} balls)</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>
      </main>
    </>
  )
}

function SplitRow({ label, tally }: { label: string; tally: Tally }) {
  const rate = winRate(tally)
  return (
    <div className="mb-3">
      <p className="mb-1 flex justify-between">
        <span>{label}</span>
        <span>
          <b>{percent(rate)}</b>{' '}
          <span className="text-soft">
            won {tally.won} of {tally.played}
          </span>
        </span>
      </p>
      <div className="h-3 overflow-hidden rounded-sm bg-line">
        <div className="h-full rounded-r-sm bg-ours" style={{ width: `${rate ?? 0}%` }} />
      </div>
    </div>
  )
}

function Opponents({ list }: { list: Dashboard['opponents'] }) {
  const [all, setAll] = useState(false)
  return (
    <Section title="Against each team" note={`${list.length} opponents`}>
      <div className="overflow-hidden rounded-lg border border-line">
        <StatsTable
          title="Opponent"
          rows={(all ? list : list.slice(0, 8)).map((o) => ({ ...o, id: o.name }))}
          name={(o) => o.name}
          columns={[
            { short: 'P', full: 'Played', value: (o) => o.played },
            { short: 'W', full: 'Won', value: (o) => o.won, strong: true },
            { short: 'L', full: 'Lost', value: (o) => o.lost },
          ]}
        />
      </div>
      {list.length > 8 && (
        <Button variant="outline" className="mt-3 w-full" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${list.length}`}
        </Button>
      )}
    </Section>
  )
}
