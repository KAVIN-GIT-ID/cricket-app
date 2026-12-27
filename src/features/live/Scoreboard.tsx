import {
  BALLS_PER_OVER,
  type Innings,
  type MatchState,
  battingSide,
  bowlingSide,
  chaseText,
  oversText,
  plural,
  runRate,
  sideForInnings,
} from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { BallChip } from './BallChip'
import { nameIn } from './names'

/** Numerals on separate tin plates, like a hand-worked scoreboard. */
function Plates({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <div className="flex gap-1" aria-hidden>
        {String(value)
          .split('')
          .map((c, i) =>
            c === '.' ? (
              <span key={i} className="self-end font-board text-4xl leading-none">
                .
              </span>
            ) : (
              <span
                key={i}
                className="grid h-16 w-10 place-items-center rounded-sm bg-plate font-board text-5xl leading-none tabular-nums sm:h-20 sm:w-13 sm:text-6xl"
              >
                {c}
              </span>
            ),
          )}
      </div>
      <p className="mt-1 text-sm text-chalk">
        <span className="sr-only">{value} </span>
        {label}
      </p>
    </div>
  )
}

export function Scoreboard({ info, state }: { info: MatchInfo; state: MatchState }) {
  const i: Innings | undefined = state.innings.at(-1)
  const next = info.sides[sideForInnings(info, state.innings.length ? 1 : 0)].name
  if (!i)
    return (
      <section className="bg-board px-4 pt-3 pb-5 text-white">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-board text-2xl">
            {info.sides[0].name} v {info.sides[1].name}
          </h2>
          <p className="text-chalk">{state.result ?? `${plural(info.overs, 'over')} a side. ${next} to bat first.`}</p>
        </div>
      </section>
    )
  const first = state.innings[0]
  const left = info.overs * BALLS_PER_OVER - i.legal
  const over = i.overs.at(-1)
  return (
    <section className="bg-board px-4 pt-3 pb-4 text-white">
      <div className="mx-auto max-w-2xl">
        <h2 className="truncate font-board text-2xl">{battingSide(info, i).name}</h2>
        <div className="mt-2 flex items-start gap-4 sm:gap-6">
          <Plates value={i.runs} label="runs" />
          <Plates value={i.wickets} label="wickets" />
          <Plates value={oversText(i.legal)} label={`of ${plural(info.overs, 'over')}`} />
        </div>
        <p className="mt-3 text-lg font-semibold" aria-live="polite">
          {state.result ??
            chaseText(info, state) ??
            (state.phase === 'start' ? `${next} need ${state.target} to win` : `Run rate ${runRate(i.runs, i.legal)}`)}
        </p>
        {state.innings.length === 2 && (
          <p className="text-chalk">
            {battingSide(info, first).name} made {first.runs}/{first.wickets}.
            {!i.closed && ` Rate ${runRate(i.runs, i.legal)}, needed ${runRate(state.target! - i.runs, left)}.`}
          </p>
        )}
        {!i.closed && (
          <>
            <div className="mt-3 border-t border-board-2 pt-3 text-lg">
              {[i.striker, i.nonStriker].map((id, n) => {
                const b = i.batters.find((x) => x.id === id)
                return b ? (
                  <p key={b.id} className="flex justify-between gap-3">
                    <span className="truncate">
                      <span
                        aria-hidden
                        className={`mr-2 inline-block size-2.5 rounded-full ${n === 0 ? 'bg-lamp' : ''}`}
                      />
                      {nameIn(info, b.id)}
                      {n === 0 && <span className="sr-only"> (on strike)</span>}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      <b>{b.runs}</b> <span className="text-chalk">({b.balls})</span>
                    </span>
                  </p>
                ) : null
              })}
              {(() => {
                const w = i.bowlers.find((x) => x.id === (i.bowler ?? over?.bowler))
                return w ? (
                  <p className="mt-1 flex justify-between gap-3 text-chalk">
                    <span className="truncate pl-4.5">
                      {nameIn(info, w.id)}, {bowlingSide(info, i).name}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {w.wickets}/{w.runs} ({oversText(w.balls)})
                    </span>
                  </p>
                ) : null
              })()}
            </div>
            {over && (
              <div className="mt-3 flex min-h-8 flex-wrap items-center gap-1.5">
                <span className="mr-1 text-sm text-chalk">{i.bowler ? 'This over' : 'Last over'}</span>
                {over.balls.map((b, n) => (
                  <BallChip key={n} label={b} />
                ))}
                {i.freeHit && (
                  <span className="ml-auto rounded-sm bg-lamp px-2 py-0.5 font-semibold text-ink">Free hit</span>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
