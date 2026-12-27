import { Link, Navigate, useParams } from 'react-router'
import { type Game, type Score, oversOf, winRate } from '../../../shared/stats'
import { ButtonLink } from '../../components/Button'
import { CricketArt } from '../../components/CricketArt'
import { PageStatus } from '../../components/feedback'
import { FigureList } from '../../components/FigureList'
import { dayText, decimal, percent } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { PageLayout } from '../../components/PageLayout'
import { Section } from '../../components/Section'
import { useDashboard } from '../dashboard/dashboardApi'
import { gameLink } from './gameLink'

/** A match from before this app. Only what STUMPS shows publicly is known. */
export function ResultPage() {
  const key = useParams().key
  const { data, stats, error, refetch } = useDashboard()
  if (!data || !stats) return <PageStatus what="match" error={error} onRetry={refetch} />
  const game = stats.games.find((g) => g.key === key)
  if (!game)
    return (
      <PageLayout title="Match not found" back="/results">
        <ButtonLink to="/results">See all results</ButtonLink>
      </PageLayout>
    )
  if (game.matchId) return <Navigate to={gameLink(game)} replace />

  const { us, them, past } = game
  const meetings = stats.games.filter((g) => g.opponent.toLowerCase() === game.opponent.toLowerCase())
  const record = stats.opponents.find((o) => o.name.toLowerCase() === game.opponent.toLowerCase())
  const facts = [
    { label: 'Start time', value: past?.time },
    { label: 'Format', value: past?.format },
    { label: 'Match type', value: past?.stage },
    { label: 'Tournament', value: past?.tournament },
    { label: 'Ground', value: past?.ground },
    {
      label: 'Batted first',
      value: game.battedFirst === null ? '' : game.battedFirst ? data.team!.name : game.opponent,
    },
  ].filter((f) => f.value)
  return (
    <PageLayout title={`${data.team!.name} vs ${game.opponent}`} back="/results" backLabel="Results">
      <div className="grid gap-x-8 lg:grid-cols-2">
        <div className="min-w-0">
          <section className="relative isolate mb-9 overflow-hidden card p-5 pt-36 bg-festival sm:p-7 sm:pt-44">
            <CricketArt className="top-0 right-0 h-30 sm:right-4 sm:h-36" />
            <p className="flex items-center justify-between gap-3 text-white/80">
              {dayText(game.playedOn)}
              <OutcomeBadge outcome={game.outcome} />
            </p>
            <TeamScore name={data.team!.name} score={us} overs={past?.overs[0]} />
            <TeamScore name={game.opponent} score={them} overs={past?.overs[1]} />
            <p className="mt-5 border-t border-white/25 pt-4 text-lg font-semibold">
              {game.result || 'Match was not finished'}
            </p>
          </section>
          <Section title="Match details">
            <dl className="divide-y divide-line card">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-6 px-4 py-3">
                  <dt className="text-soft">{f.label}</dt>
                  <dd className="text-right font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-soft">
              Player scores are not available for this match. STUMPS shares only the team totals publicly.
            </p>
          </Section>
        </div>
        <Section title={`All matches against ${game.opponent}`}>
          {record && (
            <FigureList
              items={[
                { label: 'Played', value: record.played },
                { label: 'Won', value: record.won },
                { label: 'Win rate', value: percent(winRate(record)) },
              ]}
            />
          )}
          <ul className="mt-4 divide-y divide-line overflow-hidden card">
            {meetings.map((g) => (
              <li key={g.key}>
                <Meeting game={g} current={g === game} />
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </PageLayout>
  )
}

function TeamScore({ name, score, overs }: { name: string; score: Score | null; overs?: string }) {
  const played = overs ? oversOf(overs) : null
  return (
    <div className="mt-4 flex items-end justify-between gap-4">
      <p className="min-w-0 text-xl title break-words">{name}</p>
      <p className="shrink-0 text-right tabular-nums">
        <b className="text-6xl figure">{score ? `${score.runs}/${score.wickets}` : 'No score'}</b>
        {score && played && (
          <span className="mt-1 block text-sm text-white/80">
            {overs} overs, {decimal(score.runs / played)} an over
          </span>
        )}
      </p>
    </div>
  )
}

const Meeting = ({ game: g, current }: { game: Game; current: boolean }) => (
  <Link
    to={gameLink(g)}
    aria-current={current ? 'page' : undefined}
    className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-field aria-[current=page]:bg-total"
  >
    <OutcomeBadge short outcome={g.outcome} />
    <span className="mr-auto">{dayText(g.playedOn)}</span>
    <span className="font-semibold tabular-nums">
      {g.us?.runs ?? '–'} v {g.them?.runs ?? '–'}
    </span>
  </Link>
)
