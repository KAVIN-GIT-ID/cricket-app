import { Link, useParams } from 'react-router'
import {
  battingAverage,
  battingStrikeRate,
  bowlPoints,
  bowlingAverage,
  bowlingStrikeRate,
  economy,
  fieldPoints,
  powerRating,
} from '../../../shared/stats'
import { ButtonLink } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { FigureList } from '../../components/FigureList'
import { dayText, decimal } from '../../components/format'
import { PageLayout } from '../../components/PageLayout'
import { CompareIcon } from '../../components/icons'
import { Section } from '../../components/Section'
import { useIsScorer } from '../auth/authApi'
import { useDashboard } from '../dashboard/dashboardApi'
import { bestText, boardById, highText, rank } from './boards'
import { CareerSection } from './CareerSection'
import { PhotoButton } from './PhotoButton'
import { ProfileCard } from './ProfileCard'

export function PlayerPage() {
  const id = useParams().id!
  const scorer = useIsScorer()
  const { data, stats, error, refetch } = useDashboard()
  if (!data || !stats) return <PageStatus what="player" error={error} onRetry={refetch} />
  const player = stats.players.find((p) => p.id === id)
  if (!player)
    return (
      <PageLayout title="Player not found" back="/players">
        <ButtonLink to="/players">See all players</ButtonLink>
      </PageLayout>
    )
  const { totals: t, form } = player
  const place = rank(stats.players, boardById('mvp')).indexOf(player) + 1
  return (
    <div className="lg:wide lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-8 lg:py-8 xl:grid-cols-[26rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-24">
        <ProfileCard
          player={player}
          teamName={data.team!.name}
          place={place}
          rating={powerRating(player, stats.players)}
          action={
            <div className="flex flex-wrap gap-2">
              {scorer && <PhotoButton player={player} />}
              <Link
                to={`/players/compare?a=${player.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sheet px-4 font-semibold shadow-sm ring-1 ring-line hover:bg-field"
              >
                <CompareIcon />
                Compare
              </Link>
            </div>
          }
        />
      </div>
      <main className="wide pt-6 pb-8 lg:p-0">
        <div className="grid gap-x-8 2xl:grid-cols-2">
          <Section title="Batting">
            {t.inns ? (
              <>
                <Recent label="Recent scores" list={form.bat} />
                <FigureList
                  items={[
                    { label: 'Runs', value: t.runs },
                    { label: 'Average', value: decimal(battingAverage(t)) },
                    { label: 'Strike rate', value: decimal(battingStrikeRate(t)) },
                    { label: 'High score', value: highText(t) },
                    { label: 'Innings', value: t.inns },
                    { label: 'Not out', value: t.inns - t.outs },
                    { label: 'Fours', value: t.fours },
                    { label: 'Sixes', value: t.sixes },
                    { label: 'Ducks', value: t.ducks },
                    { label: '30s', value: t.thirties },
                    { label: '50s', value: t.fifties },
                    { label: '100s', value: t.hundreds },
                  ]}
                />
              </>
            ) : (
              <p className="text-soft">Has not batted yet.</p>
            )}
          </Section>
          <Section title="Bowling">
            {t.bowlInns ? (
              <>
                <Recent label="Recent figures" list={form.bowl.map((x) => x.replace('-', '/'))} />
                <FigureList
                  items={[
                    { label: 'Wickets', value: t.wickets },
                    { label: 'Average', value: decimal(bowlingAverage(t)) },
                    { label: 'Economy', value: decimal(economy(t)) },
                    { label: 'Best', value: bestText(t) },
                    { label: 'Innings', value: t.bowlInns },
                    { label: 'Strike rate', value: decimal(bowlingStrikeRate(t)) },
                    { label: 'Balls', value: t.bowled },
                    { label: 'Runs given', value: t.conceded },
                    { label: 'Dot balls', value: t.dots },
                    { label: 'Maidens', value: t.maidens },
                    { label: '3 wickets', value: t.threes },
                    { label: '5 wickets', value: t.fives },
                  ]}
                />
              </>
            ) : (
              <p className="text-soft">Has not bowled yet.</p>
            )}
          </Section>
          <Section title="Fielding">
            <FigureList
              items={[
                { label: 'Catches', value: t.catches },
                { label: 'Run outs', value: t.runouts },
                { label: 'Stumpings', value: t.stumpings },
              ]}
            />
          </Section>
          <Section title="MVP points">
            <FigureList
              items={[
                { label: 'Batting', value: decimal(t.batPoints) },
                { label: 'Bowling', value: bowlPoints(t) },
                { label: 'Fielding', value: fieldPoints(t) },
                { label: 'Team rank', value: place || '-' },
              ]}
            />
          </Section>
        </div>
        {player.profile?.career && <CareerSection career={player.profile.career} />}
        {data.snapshot && (
          <p className="text-sm text-soft">
            STUMPS figures up to {dayText(data.snapshot.asOf)}, plus every match finished in this app.
          </p>
        )}
      </main>
    </div>
  )
}

const Recent = ({ label, list }: { label: string; list: string[] }) =>
  list.length ? (
    <p className="mb-3 flex flex-wrap items-center gap-2">
      <span className="text-sm text-soft">{label}, latest first</span>
      {list.map((x, n) => (
        <span key={n} className="rounded-md bg-sheet px-2.5 py-1 font-semibold tabular-nums shadow-sm">
          {x}
        </span>
      ))}
    </p>
  ) : null
