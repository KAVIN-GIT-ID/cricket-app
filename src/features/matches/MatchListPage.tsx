import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import lion from '../../assets/lion.webp'
import { ButtonLink } from '../../components/Button'
import { ConfirmDialog } from '../../components/Dialog'
import { ErrorText, Loading } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { Section } from '../../components/Section'
import { errorMessage } from '../../services/baseApi'
import type { MatchListItem } from '../../services/http'
import { AccountButton } from '../auth/AccountDetails'
import { useIsScorer, useSessionQuery } from '../auth/authApi'
import { useDashboard } from '../dashboard/dashboardApi'
import { ResultCard } from '../history/ResultCard'
import { MatchCard } from './MatchCard'
import { useDeleteMatchMutation, useMatchesQuery } from './matchesApi'

export function MatchListPage() {
  // Scores change on the scoring screen, so always ask again on arrival.
  const { data: matches, error, isLoading } = useMatchesQuery(undefined, { refetchOnMountOrArgChange: true })
  const scorer = useIsScorer()
  const { data: team, stats } = useDashboard()
  const [remove, removal] = useDeleteMatchMutation()
  const [removing, setRemoving] = useState<MatchListItem | null>(null)

  const expired = !!error && 'status' in error && error.status === 401
  const { refetch } = useSessionQuery()
  useEffect(() => {
    if (expired) void refetch()
  }, [expired, refetch])

  const live = matches?.filter((m) => m.summary.status === 'live') ?? []
  const others = matches?.filter((m) => m.summary.status !== 'live') ?? []
  // Matches scored here already have a card above.
  const [latest, ...earlier] = stats?.games.filter((g) => !g.matchId && g.outcome !== 'none').slice(0, 7) ?? []
  const cards = (list: MatchListItem[]) => (
    <ul className="card-grid">
      {list.map((m) => (
        <MatchCard key={m.id} match={m} onDelete={scorer ? () => setRemoving(m) : undefined} />
      ))}
    </ul>
  )

  return (
    <PageLayout
      title="Matches"
      action={
        <>
          <ButtonLink to="/teams" variant="ghost" tight>
            Teams
          </ButtonLink>
          <AccountButton className="-mr-2 lg:hidden" />
        </>
      }
    >
      {scorer && !!matches?.length && (
        <ButtonLink to="/new" block className="mb-6 sm:w-auto sm:px-10 lg:hidden">
          New match
        </ButtonLink>
      )}
      <ErrorText>{errorMessage(error ?? removal.error)}</ErrorText>
      {isLoading && <Loading what="matches" />}
      {matches?.length === 0 && <NothingYet scorer={scorer} />}
      {live.length > 0 && <Section title="Live now">{cards(live)}</Section>}
      {others.length > 0 && <Section title="Scored in this app">{cards(others)}</Section>}
      {team?.team && latest && (
        <Section title={matches?.length ? 'Earlier results' : 'Latest results'}>
          <div className="grid gap-3 lg:gap-4 xl:grid-cols-3">
            <ResultCard feature game={latest} teamName={team.team.name} />
            <ul className="grid gap-3 sm:grid-cols-2 lg:gap-4 xl:col-span-2 2xl:grid-cols-3">
              {earlier.map((g) => (
                <li key={g.key}>
                  <ResultCard game={g} teamName={team.team!.name} />
                </li>
              ))}
            </ul>
          </div>
          <Link
            to="/results"
            className="mt-4 flex min-h-12 items-center justify-center rounded-md border border-line bg-white font-semibold hover:border-board sm:inline-flex sm:px-8"
          >
            See all {stats!.games.length} results
          </Link>
        </Section>
      )}
      {removing && (
        <ConfirmDialog
          title="Delete this match?"
          confirm="Delete match"
          cancel="Keep it"
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            void remove(removing.id)
            setRemoving(null)
          }}
        >
          {removing.names.join(' v ')} and its scorecard will be gone for good. Shared links will stop working.
        </ConfirmDialog>
      )}
    </PageLayout>
  )
}

/** Fills the page until the first match is scored here, and says what will appear. */
const NothingYet = ({ scorer }: { scorer: boolean }) => (
  <section className="relative isolate mb-9 overflow-hidden rounded-xl px-5 py-7 text-white shadow-md bg-stadium sm:px-8 sm:py-9">
    <img
      src={lion}
      alt=""
      className="pointer-events-none absolute top-1/2 -right-10 -z-10 h-[150%] max-w-none -translate-y-1/2 opacity-15 sm:right-6"
    />
    <h2 className="max-w-md text-2xl title sm:text-3xl">No matches scored here yet</h2>
    <p className="mt-2 max-w-md text-chalk">
      {scorer
        ? 'Start a match and everyone in the team can follow it ball by ball.'
        : 'When your scorer starts a match, you can follow it here ball by ball.'}
    </p>
    {scorer && (
      <ButtonLink to="/new" variant="lamp" className="mt-5 px-8">
        New match
      </ButtonLink>
    )}
  </section>
)
