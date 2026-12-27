import { useEffect, useState } from 'react'
import { ButtonLink } from '../../components/Button'
import { ConfirmDialog } from '../../components/Dialog'
import { ErrorText, Loading } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { errorMessage } from '../../services/baseApi'
import type { MatchListItem } from '../../services/http'
import { AccountDetails } from '../auth/AccountDetails'
import { useIsScorer, useSessionQuery } from '../auth/authApi'
import { MatchCard } from './MatchCard'
import { useDeleteMatchMutation, useMatchesQuery } from './matchesApi'

export function MatchListPage() {
  // Scores change on the scoring screen, so always ask again on arrival.
  const { data: matches, error, isLoading } = useMatchesQuery(undefined, { refetchOnMountOrArgChange: true })
  const scorer = useIsScorer()
  const [remove, removal] = useDeleteMatchMutation()
  const [removing, setRemoving] = useState<MatchListItem | null>(null)

  const expired = !!error && 'status' in error && error.status === 401
  const { refetch } = useSessionQuery()
  useEffect(() => {
    if (expired) void refetch()
  }, [expired, refetch])

  return (
    <PageLayout
      title="Matches"
      action={
        <ButtonLink to="/teams" variant="ghost" tight className="-mr-2">
          Teams
        </ButtonLink>
      }
    >
      {scorer && (
        <ButtonLink to="/new" block className="mb-6 sm:w-auto sm:px-10 lg:hidden">
          New match
        </ButtonLink>
      )}
      <ErrorText>{errorMessage(error ?? removal.error)}</ErrorText>
      {isLoading && <Loading what="matches" />}
      {matches?.length === 0 && <p className="text-soft">No matches scored in this app yet.</p>}
      <ul className="card-grid">
        {matches?.map((m) => (
          <MatchCard key={m.id} match={m} onDelete={scorer ? () => setRemoving(m) : undefined} />
        ))}
      </ul>
      <section aria-label="Account" className="mt-10 border-t border-line pt-6">
        <AccountDetails />
      </section>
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
