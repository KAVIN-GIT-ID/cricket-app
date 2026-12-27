import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { battingSide, replay } from '../../../shared/scoring'
import { useAppSelector } from '../../app/hooks'
import { BackLink, Button, ButtonLink } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { Tabs } from '../../components/Tabs'
import { errorMessage } from '../../services/baseApi'
import { shareMatch } from '../matches/shareMatch'
import { useMatchQuery } from './liveApi'
import { OversList } from './OversList'
import { Scoreboard } from './Scoreboard'
import { Scorecard } from './Scorecard'

export function MatchPage() {
  const id = useParams().id!
  const { data, error, refetch } = useMatchQuery(id)
  const connection = useAppSelector((s) => s.live[id])
  const state = useMemo(() => data && replay(data.info, data.events), [data])
  const [view, setView] = useState<'card' | 'overs'>('card')
  const [picked, setPicked] = useState<number | null>(null)
  const [shared, setShared] = useState('')

  const missing = connection === 'deleted' || (!!error && 'status' in error && error.status === 404)
  if (!data || !state || missing)
    return (
      <PageStatus
        what="match"
        error={missing ? 'This match does not exist or was deleted.' : errorMessage(error)}
        onRetry={missing ? undefined : refetch}
      >
        <ButtonLink to="/matches" variant="outline">
          Go to matches
        </ButtonLink>
      </PageStatus>
    )

  const { info } = data
  const playing = state.phase !== 'done'
  const last = state.innings.length - 1
  const shown = Math.min(picked ?? last, last)
  const innings = state.innings[shown]
  return (
    <>
      <header className="sticky top-0 z-10 bg-board text-white">
        <div className="mx-auto flex min-h-14 max-w-2xl items-center gap-2 px-4">
          {data.canScore && <BackLink to="/matches" label="Matches" />}
          <h1 className="truncate font-semibold">
            {info.sides[0].name} v {info.sides[1].name}
          </h1>
          {playing && (
            <span
              role="status"
              className={`ml-auto shrink-0 text-sm ${connection === 'live' ? 'text-lamp' : 'text-chalk'}`}
            >
              {connection === 'live' ? '● Live' : 'Connecting…'}
            </span>
          )}
        </div>
      </header>
      <Scoreboard info={info} state={state} />
      <main className="mx-auto max-w-2xl px-4 pt-4 pb-16">
        <div className="mb-5 flex gap-2">
          {data.canScore && playing && (
            <ButtonLink className="flex-1" to={`/m/${id}/score`}>
              Score this match
            </ButtonLink>
          )}
          <Button variant="outline" className="flex-1" onClick={async () => setShared(await shareMatch(id, info))}>
            {shared || 'Share link'}
          </Button>
        </div>
        {!innings ? (
          <p className="text-soft">Play hasn't started. The score will appear here ball by ball.</p>
        ) : (
          <>
            {last > 0 && (
              <Tabs
                label="Innings"
                value={String(shown)}
                onChange={(v) => setPicked(Number(v))}
                options={state.innings.map((x, n) => ({
                  value: String(n),
                  label: `${battingSide(info, x).name} ${x.runs}/${x.wickets}`,
                }))}
              />
            )}
            <Tabs
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: 'card', label: 'Scorecard' },
                { value: 'overs', label: 'Overs' },
              ]}
            />
            {view === 'card' ? (
              <Scorecard info={info} innings={innings} />
            ) : (
              <OversList info={info} innings={innings} />
            )}
          </>
        )}
      </main>
    </>
  )
}
