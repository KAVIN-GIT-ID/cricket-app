import { PageStatus } from '../../components/feedback'
import { dayText } from '../../components/format'
import { PageLayout } from '../../components/PageLayout'
import { Panel } from '../../components/Panel'
import { Section } from '../../components/Section'
import { useIsScorer } from '../auth/authApi'
import { ImportButton } from '../history/ImportButton'
import { useDashboard } from './dashboardApi'
import { Leaderboard } from './Leaderboard'
import { leadersOf } from './leaders'
import { MonthChart } from './MonthChart'
import { Opponents } from './Opponents'
import { Partnerships } from './Partnerships'
import { ScoreChart } from './ScoreChart'
import { TeamHero } from './TeamHero'
import { TopperCard } from './TopperCard'
import { TopPlayers, topFaces } from './TopPlayers'
import { WinPanels } from './WinPanels'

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
  const faces = topFaces(stats.players)
  // The poster already shows these two.
  const others = leadersOf(stats.players).filter((l) => !faces.some((f) => f.player.id === l.player.id))
  return (
    <>
      <TeamHero name={data.team.name} stats={stats} />
      <main className="wide pt-5 pb-8">
        {faces.length > 0 && (
          <Section title="Leaders" note="Pick a player to see their full record">
            <div className="grid gap-3 lg:gap-4 xl:grid-cols-12">
              <TopPlayers faces={faces} className="xl:col-span-5" />
              <Leaderboard players={stats.players} className="xl:col-span-7" />
            </div>
            {others.length > 0 && (
              <ul className="mt-3 grid grid-cols-1 gap-3 min-[22rem]:grid-cols-2 lg:mt-4 lg:gap-4 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
                {others.slice(0, 4).map((leader, n) => (
                  <li key={leader.player.id} className="min-w-0">
                    <TopperCard leader={leader} order={n + 2} />
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}
        <Section title="Form">
          <div className="grid gap-3 lg:gap-4 xl:grid-cols-2">
            <Panel title="Last 15 scores" note="Pick a match to see its result">
              <ScoreChart games={stats.games} teamName={data.team.name} />
            </Panel>
            <Panel title="Month by month" note="One block is one match">
              <MonthChart months={stats.months} />
            </Panel>
          </div>
        </Section>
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
