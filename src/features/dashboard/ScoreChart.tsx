import { useId, useState } from 'react'
import type { Game } from '../../../shared/stats'
import { dayText } from '../../components/format'
import { Legend } from '../../components/Legend'
import { useWidth } from '../../components/screen'

const LEFT = 34
const TOP = 12
const BOTTOM = 34
const BADGE = { won: ['W', 'fill-ours'], lost: ['L', 'fill-theirs'], tied: ['T', 'fill-soft'], none: ['', ''] } as const

/** Our score and theirs, match by match, with the result under each. */
export function ScoreChart({ games, teamName }: { games: Game[]; teamName: string }) {
  const shown = games
    .filter((g) => g.us && g.them && g.outcome !== 'none')
    .slice(0, 15)
    .toReversed()
  const [picked, setPicked] = useState(shown.length - 1)
  const [box, W] = useWidth(360)
  const glow = useId()
  const H = W > 500 ? 270 : 220
  if (shown.length < 2) return <p className="text-soft">The chart appears after two finished matches.</p>
  const top = Math.ceil(Math.max(...shown.flatMap((g) => [g.us!.runs, g.them!.runs])) / 50) * 50 || 50
  const y = (runs: number) => TOP + (H - TOP - BOTTOM) * (1 - runs / top)
  const step = (W - LEFT) / shown.length
  const badge = Math.min(18, step - 4)
  const x = (n: number) => LEFT + step * (n + 0.5)
  const path = (side: 'us' | 'them') => shown.map((g, n) => `${n ? 'L' : 'M'}${x(n)} ${y(g[side]!.runs)}`).join('')
  const at = Math.min(picked, shown.length - 1)
  const active = shown[at]
  return (
    <figure ref={box}>
      <Legend
        items={[
          { label: teamName, className: 'bg-us' },
          { label: 'Opponent', className: 'bg-them' },
        ]}
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        height={H}
        className="block w-full"
        role="group"
        aria-label={`Scores in the last ${shown.length} matches`}
      >
        <defs>
          <linearGradient id={glow} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--color-us)" stopOpacity="0.45" />
            <stop offset="1" stopColor="var(--color-us)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {Array.from({ length: top / 50 + 1 }, (_, n) => n * 50).map((runs) => (
          <g key={runs}>
            <line x1={LEFT} x2={W} y1={y(runs)} y2={y(runs)} className="stroke-line" />
            <text x={LEFT - 8} y={y(runs) + 4} textAnchor="end" className="fill-soft text-xs">
              {runs}
            </text>
          </g>
        ))}
        <line x1={x(at)} x2={x(at)} y1={TOP} y2={y(0)} className="stroke-soft" strokeDasharray="3 4" />
        <path d={`${path('us')}L${x(shown.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} fill={`url(#${glow})`} />
        <g fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
          <path d={path('them')} className="stroke-them" />
          <path d={path('us')} className="stroke-us" />
        </g>
        {shown.map((g, n) => {
          const [letter, fill] = BADGE[g.outcome]
          const r = n === at ? 6 : 4
          return (
            <g
              key={g.key}
              role="button"
              tabIndex={0}
              aria-label={`${dayText(g.playedOn)}: ${teamName} ${g.us!.runs}, ${g.opponent} ${g.them!.runs}`}
              onPointerEnter={() => setPicked(n)}
              onFocus={() => setPicked(n)}
              onClick={() => setPicked(n)}
              className="cursor-pointer outline-none"
            >
              <rect x={x(n) - step / 2} width={step} height={H} className="fill-transparent" />
              <circle cx={x(n)} cy={y(g.them!.runs)} r={r} strokeWidth="2" className="fill-them stroke-sheet" />
              <circle cx={x(n)} cy={y(g.us!.runs)} r={r} strokeWidth="2" className="fill-us stroke-sheet" />
              <rect
                x={x(n) - badge / 2}
                y={H - 21}
                width={badge}
                height="18"
                rx="5"
                className={fill}
                opacity={n === at ? 1 : 0.75}
              />
              <text x={x(n)} y={H - 8} textAnchor="middle" className="fill-white text-[11px] font-bold">
                {letter}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption aria-live="polite" className="mt-3 rounded-lg bg-field px-3 py-2 text-sm">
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
