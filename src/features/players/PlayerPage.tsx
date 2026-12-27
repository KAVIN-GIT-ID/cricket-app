import { useParams } from 'react-router'
import {
  battingAverage,
  battingStrikeRate,
  bowlPoints,
  bowlingAverage,
  bowlingStrikeRate,
  economy,
  fieldPoints,
  mvpPoints,
} from '../../../shared/stats'
import { ButtonLink } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { FigureList } from '../../components/FigureList'
import { dayText, decimal } from '../../components/format'
import { PageLayout } from '../../components/PageLayout'
import { Section } from '../../components/Section'
import { useDashboard } from '../dashboard/dashboardApi'
import { bestText, boardById, highText, rank } from './boards'

export function PlayerPage() {
  const id = useParams().id!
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
    <PageLayout title={player.name} back="/players">
      <p className="mb-6 text-lg">
        {t.matches} {t.matches === 1 ? 'match' : 'matches'} for {data.team!.name}
        {place > 0 && (
          <span className="block text-base text-soft">
            {decimal(mvpPoints(t))} MVP points, number {place} in the team
          </span>
        )}
      </p>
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
          ]}
        />
      </Section>
      {data.snapshot && (
        <p className="text-sm text-soft">
          STUMPS figures up to {dayText(data.snapshot.asOf)}, plus every match finished in this app.
        </p>
      )}
    </PageLayout>
  )
}

const Recent = ({ label, list }: { label: string; list: string[] }) =>
  list.length ? (
    <p className="mb-3 flex flex-wrap items-center gap-2">
      <span className="text-sm text-soft">{label}, latest first</span>
      {list.map((x, n) => (
        <span key={n} className="rounded-sm bg-board px-2 py-1 font-semibold text-white tabular-nums">
          {x}
        </span>
      ))}
    </p>
  ) : null
