import { useState } from 'react'
import type { Game } from '../../../shared/stats'
import { dayText } from '../../components/format'
import { Legend } from '../../components/Legend'
import { useWidth } from '../../components/screen'

const LEFT = 30
const TOP = 8
const BOTTOM = 10

/** Our score beside theirs, match by match. */
export function ScoreChart({ games, teamName }: { games: Game[]; teamName: string }) {
  const shown = games
    .filter((g) => g.us && g.them && g.outcome !== 'none')
    .slice(0, 15)
    .toReversed()
  const [picked, setPicked] = useState(shown.length - 1)
  const [box, W] = useWidth(360)
  const H = W > 500 ? 280 : 190
  if (shown.length < 2) return <p className="text-soft">The chart appears after two finished matches.</p>
  const top = Math.ceil(Math.max(...shown.flatMap((g) => [g.us!.runs, g.them!.runs])) / 50) * 50
  const y = (runs: number) => TOP + (H - TOP - BOTTOM) * (1 - runs / top)
  const step = (W - LEFT) / shown.length
  const thick = Math.min(18, step / 2 - 2)
  /** Rounded at the value end, flat on the zero line. */
  const bar = (x: number, runs: number) => {
    const r = Math.min(3, y(0) - y(runs))
    return `M${x} ${y(0)}V${y(runs) + r}q0 ${-r} ${r} ${-r}h${thick - 2 * r}q${r} 0 ${r} ${r}V${y(0)}Z`
  }
  const active = shown[picked] ?? shown.at(-1)!
  return (
    <figure ref={box}>
      <Legend
        items={[
          { label: teamName, className: 'bg-ours' },
          { label: 'Opponent', className: 'bg-theirs' },
        ]}
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        height={H}
        className="block w-full rounded-lg border border-line bg-white"
        role="group"
        aria-label={`Scores in the last ${shown.length} matches`}
      >
        {Array.from({ length: top / 50 + 1 }, (_, n) => n * 50).map((runs) => (
          <g key={runs}>
            <line x1={LEFT} x2={W - 4} y1={y(runs)} y2={y(runs)} className="stroke-line" />
            <text x={LEFT - 5} y={y(runs) + 4} textAnchor="end" className="fill-soft text-xs">
              {runs}
            </text>
          </g>
        ))}
        {shown.map((g, n) => {
          const x = LEFT + step * (n + 0.5)
          const label = `${dayText(g.playedOn)}: ${teamName} ${g.us!.runs}, ${g.opponent} ${g.them!.runs}`
          return (
            <g
              key={g.key}
              role="button"
              tabIndex={0}
              aria-label={label}
              onPointerEnter={() => setPicked(n)}
              onFocus={() => setPicked(n)}
              onClick={() => setPicked(n)}
              className="cursor-pointer outline-none"
            >
              <rect
                x={x - step / 2}
                y={0}
                width={step}
                height={H}
                className={g === active ? 'fill-field' : 'fill-transparent'}
              />
              <path d={bar(x - 1 - thick, g.us!.runs)} className="fill-ours" />
              <path d={bar(x + 1, g.them!.runs)} className="fill-theirs" />
            </g>
          )
        })}
      </svg>
      <figcaption aria-live="polite" className="mt-2 text-sm">
        <b>
          {teamName} {active.us!.runs}/{active.us!.wickets}
        </b>
        , {active.opponent} {active.them!.runs}/{active.them!.wickets}
        <span className="block text-soft">
          {dayText(active.playedOn)}. {active.result}
        </span>
      </figcaption>
    </figure>
  )
}
