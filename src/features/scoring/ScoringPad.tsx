import { useState } from 'react'
import type { Innings } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { EXTRAS, type Extra, makeBall } from './extras'
import type { AddEvent } from './useScorer'
import { WicketForm } from './WicketForm'

export function ScoringPad({ info, innings, add }: { info: MatchInfo; innings: Innings; add: AddEvent }) {
  const [on, setOn] = useState<Set<Extra>>(new Set())
  const [wicket, setWicket] = useState(false)
  const toggle = (x: Extra) => {
    const next = new Set(on)
    if (next.delete(x)) return setOn(next)
    // A no-ball can also have byes or leg byes. Nothing else combines.
    if (x === 'wd') next.clear()
    else next.delete('wd')
    if (x === 'b') next.delete('lb')
    if (x === 'lb') next.delete('b')
    setOn(next.add(x))
  }
  const byes = on.has('b') || on.has('lb')
  const hint = on.has('wd')
    ? 'Wide: 1 run, plus any the batters ran'
    : on.has('nb')
      ? byes
        ? 'No-ball: 1 run, plus byes run'
        : 'No-ball: 1 run, plus runs off the bat'
      : byes
        ? 'Runs taken without hitting the ball'
        : 'Tap the runs scored'
  const plate =
    'figure grid h-16 lg:h-20 place-items-center rounded-xl text-4xl active:scale-97 disabled:opacity-35 motion-reduce:active:scale-100'
  return (
    <>
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Extras">
        {EXTRAS.map(([x, label]) => (
          <button
            key={x}
            aria-pressed={on.has(x)}
            onClick={() => toggle(x)}
            className="min-h-12 rounded-xl border border-line bg-sheet font-semibold aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="my-2.5 text-soft">{hint}</p>
      <div className="grid grid-cols-4 gap-2">
        {[0, 1, 2, 3, 4, 5, 6].map((r) => (
          <button
            key={r}
            disabled={byes && !on.has('nb') && r === 0}
            onClick={() => add(makeBall(on, r))}
            aria-label={`${r} ${r === 1 ? 'run' : 'runs'}`}
            className={`${plate} bg-sheet ${r === 4 || r === 6 ? 'border-2 border-board' : 'border border-line'}`}
          >
            {on.has('wd') || on.has('nb') ? `+${r}` : r}
          </button>
        ))}
        <button className={`${plate} bg-ball text-white`} onClick={() => setWicket(true)}>
          Out
        </button>
      </div>
      {wicket && <WicketForm info={info} innings={innings} on={on} add={add} onClose={() => setWicket(false)} />}
    </>
  )
}
