import { useEffect, useState } from 'react'
import { ButtonLink } from '../../components/Button'
import { ConfirmDialog } from '../../components/Dialog'
import { ErrorText, Loading } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { errorMessage } from '../../services/baseApi'
import type { MatchListItem } from '../../services/http'
import { useSessionQuery, useSignOutMutation } from '../auth/authApi'
import { MatchCard } from './MatchCard'
import { useDeleteMatchMutation, useMatchesQuery } from './matchesApi'

export function MatchListPage() {
  const session = useSessionQuery()
  // Scores change on the scoring screen, so always ask again on arrival.
  const { data: matches, error, isLoading } = useMatchesQuery(undefined, { refetchOnMountOrArgChange: true })
  const [signOut, signingOut] = useSignOutMutation()
  const [remove, removal] = useDeleteMatchMutation()
  const [removing, setRemoving] = useState<MatchListItem | null>(null)

  const expired = !!error && 'status' in error && error.status === 401
  const { refetch } = session
  useEffect(() => {
    if (expired) void refetch()
  }, [expired, refetch])

  return (
    <PageLayout
      title="Your matches"
      action={
        <nav className="-mr-3 flex">
          <ButtonLink to="/history" variant="ghost" className="px-3">
            Results
          </ButtonLink>
          <ButtonLink to="/teams" variant="ghost" className="px-3">
            Teams
          </ButtonLink>
        </nav>
      }
    >
      <ButtonLink to="/new" block className="mb-6">
        New match
      </ButtonLink>
      <ErrorText>{errorMessage(error ?? removal.error ?? signingOut.error)}</ErrorText>
      {isLoading && <Loading what="matches" />}
      {matches?.length === 0 && <p className="text-soft">No matches yet. Add two teams, then start a new match.</p>}
      <ul className="space-y-3">
        {matches?.map((m) => (
          <MatchCard key={m.id} match={m} onDelete={() => setRemoving(m)} />
        ))}
      </ul>
      <p className="mt-10 text-sm text-soft">
        Signed in as {session.data?.user?.name}.{' '}
        <button className="min-h-11 px-1 font-semibold text-ink underline" onClick={() => signOut()}>
          Sign out
        </button>
      </p>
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
