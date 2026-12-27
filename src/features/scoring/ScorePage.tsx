import { useMemo } from 'react'
import { useParams } from 'react-router'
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
import { AppHeader } from '../../components/AppHeader'
import { ButtonLink } from '../../components/Button'
import { ErrorText, PageStatus } from '../../components/feedback'
import { useScreen } from '../../components/screen'
import { Scoreboard } from '../live/Scoreboard'
import { Scorecard } from '../live/Scorecard'
import { StatusLine } from '../live/StatusLine'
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
  offline: 'Offline, saved on this device',
  signin: 'Sign in again to upload',
  conflict: 'Needs your choice',
  error: 'Not uploaded',
}

export function ScorePage() {
  const id = useParams().id!
  const { view, error, add, undo, resolve } = useScorer(id)
  const wide = useScreen('lg')
  const info = view?.info
  const events = view?.events
  const state = useMemo(() => info && events && replay(info, events), [info, events])

  if (!view || !state)
    return (
      <PageStatus what="match" error={error}>
        <ButtonLink to={`/m/${id}`}>View scorecard</ButtonLink>
      </PageStatus>
    )

  const latest = state.innings.at(-1)
  const calm = view.status === 'saved' || view.status === 'saving'
  return (
    <>
      <AppHeader
        title={`${view.info.sides[0].name} vs ${view.info.sides[1].name}`}
        back="/matches"
        backLabel="Matches"
        action={
          <ButtonLink variant="onDark" tight to={`/m/${id}`}>
            Scorecard
          </ButtonLink>
        }
      />
      <StatusLine
        info={view.info}
        state={state}
        aside={
          <span role="status" className={`shrink-0 text-sm ${calm ? 'text-soft' : 'font-semibold text-ball'}`}>
            {STATUS[view.status]}
          </span>
        }
      />
      <div
        className={`lg:wide lg:pt-6 ${latest ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6' : ''}`}
      >
        <div className="min-w-0">
          <Scoreboard info={view.info} state={state} />
          {wide && latest && (
            <section aria-label="Scorecard" className="mt-4 overflow-hidden rounded-lg border border-line bg-white">
              <Scorecard info={view.info} innings={latest} />
            </section>
          )}
        </div>
        <main className="px-4 pt-4 pb-8 sm:px-6 lg:sticky lg:top-24 lg:rounded-lg lg:border lg:border-line lg:bg-white lg:p-6">
          <ErrorText>{error ?? view.message}</ErrorText>
          {/* A new key after every event clears half-made choices, such as a selected extra. */}
          <NextStep key={`${view.events.length}:${view.events.at(-1)?.eid}`} info={view.info} state={state} add={add} />
          <ScoringTools id={id} info={view.info} state={state} add={add} undo={undo} canUndo={view.events.length > 0} />
        </main>
      </div>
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
