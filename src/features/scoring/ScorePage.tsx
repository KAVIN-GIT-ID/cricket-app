import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import {
  type Innings,
  type MatchState,
  availableBatters,
  availableBowlers,
  currentInnings,
  oversText,
  replay,
} from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { BackLink, ButtonLink } from '../../components/Button'
import { ErrorText, PageStatus } from '../../components/feedback'
import { Scoreboard } from '../live/Scoreboard'
import { ConflictDialog } from './ConflictDialog'
import { PlayerPicker } from './PlayerPicker'
import type { SyncStatus } from './scorer'
import { ScoringPad } from './ScoringPad'
import { ScoringTools } from './ScoringTools'
import { StartInnings } from './StartInnings'
import { type AddEvent, useScorer } from './useScorer'

const STATUS: Record<SyncStatus, string> = {
  saved: 'Saved',
  saving: 'Saving…',
  offline: 'Offline, saved on this phone',
  signin: 'Sign in again to upload',
  conflict: 'Needs your choice',
  error: 'Not uploaded',
}

export function ScorePage() {
  const id = useParams().id!
  const { view, error, add, undo, resolve } = useScorer(id)
  const info = view?.info
  const events = view?.events
  const state = useMemo(() => info && events && replay(info, events), [info, events])

  if (!view || !state)
    return (
      <PageStatus what="match" error={error}>
        <ButtonLink to={`/m/${id}`}>View scorecard</ButtonLink>
      </PageStatus>
    )

  const calm = view.status === 'saved' || view.status === 'saving'
  return (
    <>
      <header className="bg-board text-white">
        <div className="mx-auto flex min-h-12 max-w-2xl items-center justify-between gap-3 px-4">
          <BackLink to="/matches" label="Matches" />
          <span role="status" className={`text-sm ${calm ? 'text-chalk' : 'text-lamp'}`}>
            {STATUS[view.status]}
          </span>
          <Link to={`/m/${id}`} className="-mr-2 inline-flex min-h-11 items-center px-2 font-semibold">
            Scorecard
          </Link>
        </div>
      </header>
      <Scoreboard info={view.info} state={state} />
      <main className="mx-auto max-w-2xl px-4 pt-4 pb-8">
        <ErrorText>{error ?? view.message}</ErrorText>
        {/* A new key after every event clears half-made choices, such as a selected extra. */}
        <NextStep key={`${view.events.length}:${view.events.at(-1)?.eid}`} info={view.info} state={state} add={add} />
        <ScoringTools id={id} info={view.info} state={state} add={add} undo={undo} canUndo={view.events.length > 0} />
      </main>
      {view.status === 'conflict' && <ConflictDialog onResolve={resolve} />}
    </>
  )
}

type StepProps = { info: MatchInfo; state: MatchState; add: AddEvent }

/** Shows only what the scorer has to do right now. */
function NextStep({ info, state, add }: StepProps) {
  if (state.phase === 'done')
    return (
      <ButtonLink block to={`/m/${info.id}`}>
        See the full scorecard
      </ButtonLink>
    )
  if (state.phase === 'start') return <StartInnings info={info} state={state} add={add} />
  const innings: Innings = currentInnings(state)!
  if (state.phase === 'batter')
    return (
      <PlayerPicker
        title="Who is coming in?"
        options={availableBatters(info, innings).map((p) => ({
          ...p,
          note: innings.batters.some((b) => b.id === p.id) ? 'retired hurt' : '',
        }))}
        onPick={(id) => add({ type: 'batter', id })}
      />
    )
  if (state.phase === 'bowler')
    return (
      <PlayerPicker
        title={`Who bowls over ${innings.overs.length + 1}?`}
        options={availableBowlers(info, innings).map((p) => {
          const w = innings.bowlers.find((b) => b.id === p.id)
          return { ...p, note: w ? `${w.wickets}/${w.runs} (${oversText(w.balls)})` : '' }
        })}
        onPick={(id) => add({ type: 'bowler', id })}
      />
    )
  return <ScoringPad info={info} innings={innings} add={add} />
}
