import { useEffect, useState } from 'react'
import { ButtonLink } from '../../components/Button'
import { ConfirmDialog } from '../../components/Dialog'
import { ErrorText, Loading } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { PrivacyLink } from '../../components/PrivacyLink'
import { errorMessage } from '../../services/baseApi'
import type { MatchListItem } from '../../services/http'
import { useIsScorer, useSessionQuery, useSignOutMutation } from '../auth/authApi'
import { MatchCard } from './MatchCard'
import { useDeleteMatchMutation, useMatchesQuery } from './matchesApi'

export function MatchListPage() {
  const session = useSessionQuery()
  // Scores change on the scoring screen, so always ask again on arrival.
  const { data: matches, error, isLoading } = useMatchesQuery(undefined, { refetchOnMountOrArgChange: true })
  const scorer = useIsScorer()
  const [signOut, signingOut] = useSignOutMutation()
  const [remove, removal] = useDeleteMatchMutation()
  const [removing, setRemoving] = useState<MatchListItem | null>(null)

  const [forgetting, setForgetting] = useState(false)

  const expired = !!error && 'status' in error && error.status === 401
  const { refetch } = session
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
        <ButtonLink to="/new" block className="mb-6">
          New match
        </ButtonLink>
      )}
      <ErrorText>{errorMessage(error ?? removal.error ?? signingOut.error)}</ErrorText>
      {isLoading && <Loading what="matches" />}
      {matches?.length === 0 && <p className="text-soft">No matches scored in this app yet.</p>}
      <ul className="space-y-3">
        {matches?.map((m) => (
          <MatchCard key={m.id} match={m} onDelete={scorer ? () => setRemoving(m) : undefined} />
        ))}
      </ul>
      <p className="mt-10 text-sm text-soft">
        Signed in as {session.data?.user?.name} ({scorer ? 'can score' : 'view only'}).{' '}
        <button className="min-h-11 px-1 font-semibold text-ink underline" onClick={() => signOut({})}>
          Sign out
        </button>
        {session.data?.user?.google && (
          <button className="min-h-11 px-1 font-semibold text-ink underline" onClick={() => setForgetting(true)}>
            Delete my sign-in details
          </button>
        )}
        <PrivacyLink className="text-ink" />
      </p>
      {forgetting && (
        <ConfirmDialog
          title="Delete your sign-in details?"
          confirm="Delete details"
          cancel="Keep them"
          onClose={() => setForgetting(false)}
          onConfirm={() => {
            void signOut({ forget: true })
            setForgetting(false)
          }}
        >
          Your Google name and email will be removed and you will be signed out. Team scores and player records stay.
        </ConfirmDialog>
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
