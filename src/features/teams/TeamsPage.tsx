import { useState } from 'react'
import { plural } from '../../../shared/scoring'
import { Button } from '../../components/Button'
import { ErrorText, Loading } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { errorMessage } from '../../services/baseApi'
import type { Team } from '../../services/http'
import { useIsScorer } from '../auth/authApi'
import { TeamEditor } from './TeamEditor'
import { useTeamsQuery } from './teamsApi'

export function TeamsPage() {
  const { data: teams, error, isLoading } = useTeamsQuery()
  const scorer = useIsScorer()
  const [editing, setEditing] = useState<Team | 'new' | null>(null)
  return (
    <PageLayout title="Teams" back="/matches">
      {scorer && (
        <Button block className="mb-6 sm:w-auto sm:px-10" onClick={() => setEditing('new')}>
          Add a team
        </Button>
      )}
      <ErrorText>{errorMessage(error)}</ErrorText>
      {isLoading && <Loading what="teams" />}
      {teams?.length === 0 && <p className="text-soft">No teams yet. Add your team and the one you're playing.</p>}
      <ul className="card-grid empty:hidden">
        {teams?.map((t) => (
          <li key={t.id} className="overflow-hidden rounded-lg border border-line bg-white">
            <button
              className="flex min-h-14 w-full items-center justify-between gap-4 px-4 text-left enabled:hover:bg-field enabled:active:bg-field"
              disabled={!scorer}
              onClick={() => setEditing(t)}
            >
              <span className="truncate text-lg font-semibold">{t.name}</span>
              <span className="shrink-0 text-soft">{plural(t.players.length, 'player')}</span>
            </button>
          </li>
        ))}
      </ul>
      {editing && <TeamEditor team={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </PageLayout>
  )
}
