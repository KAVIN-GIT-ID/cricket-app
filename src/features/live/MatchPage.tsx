import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { replay } from '../../../shared/scoring'
import { useAppSelector } from '../../app/hooks'
import { AppHeader } from '../../components/AppHeader'
import { ButtonLink } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { ShareIcon } from '../../components/icons'
import { useScreen } from '../../components/screen'
import { Tabs } from '../../components/Tabs'
import { errorMessage } from '../../services/baseApi'
import { shareMatch } from '../matches/shareMatch'
import { Commentary } from './Commentary'
import { InningsList } from './InningsList'
import { useMatchQuery } from './liveApi'
import { MatchInfoView } from './MatchInfoView'
import { MatchSummaryView } from './MatchSummaryView'
import { Scorecard } from './Scorecard'
import { StatusLine } from './StatusLine'

type View = 'info' | 'summary' | 'card' | 'commentary'
const VIEWS: { value: View; label: string }[] = [
  { value: 'info', label: 'Info' },
  { value: 'summary', label: 'Summary' },
  { value: 'card', label: 'Scorecard' },
  { value: 'commentary', label: 'Commentary' },
]

export function MatchPage() {
  const id = useParams().id!
  const { data, error, refetch } = useMatchQuery(id)
  const connection = useAppSelector((s) => s.live[id])
  const state = useMemo(() => data && replay(data.info, data.events), [data])
  const [picked, setPicked] = useState<View | null>(null)
  const [shared, setShared] = useState('')
  const wide = useScreen('lg')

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
  const view = picked ?? (playing ? 'summary' : 'card')
  return (
    <>
      <AppHeader
        title={`${info.sides[0].name} vs ${info.sides[1].name}`}
        back={data.canScore ? '/matches' : undefined}
        backLabel="Matches"
        action={
          <>
            {data.canScore && playing && (
              <ButtonLink variant="outline" tight to={`/m/${id}/score`} aria-label="Score this match">
                Score
              </ButtonLink>
            )}
            <button
              aria-label="Share link"
              className="-mr-2 grid size-11 place-items-center"
              onClick={async () => setShared(await shareMatch(id, info))}
            >
              <ShareIcon />
            </button>
          </>
        }
        tabs={<Tabs label="View" value={view} onChange={setPicked} options={VIEWS} />}
      />
      <StatusLine
        info={info}
        state={state}
        aside={
          <span role="status" className="shrink-0 text-sm">
            {shared || (playing && (connection === 'live' ? <b className="text-ball">● Live</b> : 'Connecting…'))}
          </span>
        }
      />
      <div className="pb-8 lg:wide lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-6 lg:pt-6">
        <main className="min-w-0">
          {view === 'info' && <MatchInfoView info={info} />}
          {view === 'summary' && <MatchSummaryView info={info} state={state} />}
          {view === 'card' && (
            <InningsList info={info} state={state} openAll={wide}>
              {(innings) => <Scorecard info={info} innings={innings} />}
            </InningsList>
          )}
          {view === 'commentary' && <Commentary info={info} state={state} events={data.events} />}
        </main>
        {wide && (
          <aside aria-label="At a glance">
            {view === 'summary' ? <MatchInfoView info={info} /> : <MatchSummaryView info={info} state={state} />}
          </aside>
        )}
      </div>
    </>
  )
}
