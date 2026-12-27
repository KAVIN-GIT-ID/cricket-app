import type { ReactNode } from 'react'
import { type Dashboard, type Tally, winRate } from '../../../shared/stats'
import { Ring } from '../../components/Ring'

const wins = (t: Tally) => `won ${t.won} of ${t.played}`

/** Three equal panels: batting order, score range and the toss. */
export function WinPanels({ stats }: { stats: Dashboard }) {
  const { battingFirst, chasing, scored, conceded, toss } = stats
  const [first, second] = [winRate(battingFirst), winRate(chasing)]
  const top = Math.max(scored?.high ?? 0, conceded?.high ?? 0)
  const better =
    first === null || second === null || first === second
      ? undefined
      : first > second
        ? 'We win more when batting first'
        : 'We win more when chasing'
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      <Panel title="Batting first or chasing" note={better}>
        <div className="grid grid-cols-2 gap-3">
          <Ring share={first} label="Batting first" note={wins(battingFirst)} />
          <Ring share={second} label="Chasing" note={wins(chasing)} />
        </div>
      </Panel>
      <Panel title="Team scores" note="Runs in one innings">
        <dl className="space-y-4">
          <Bar label="Our highest" value={scored?.high} top={top} className="bg-ours" />
          <Bar label="Our lowest" value={scored?.low} top={top} className="bg-ours" />
          <Bar label="Most conceded" value={conceded?.high} top={top} className="bg-theirs" />
        </dl>
      </Panel>
      <Panel title="Toss" note="After winning it, we choose" className="md:max-xl:col-span-2">
        <div className="grid grid-cols-2 items-center gap-3">
          <Ring
            share={toss.matches ? (toss.won / toss.matches) * 100 : null}
            label="Tosses won"
            note={`${toss.won} of ${toss.matches}`}
          />
          <dl className="space-y-4">
            <Bar label="To bat" value={toss.batFirst} top={toss.won} className="bg-board" />
            <Bar label="To bowl" value={toss.bowlFirst} top={toss.won} className="bg-board" />
          </dl>
        </div>
      </Panel>
    </div>
  )
}

const Panel = ({
  title,
  note,
  className = '',
  children,
}: {
  title: string
  note?: string
  className?: string
  children: ReactNode
}) => (
  <section className={`flex flex-col rounded-xl border border-line bg-white p-4 shadow-xs lg:p-5 ${className}`}>
    <h3 className="text-base title">{title}</h3>
    {note && <p className="mt-0.5 text-sm text-soft">{note}</p>}
    <div className="my-auto pt-4">{children}</div>
  </section>
)

const Bar = ({ label, value, top, className }: { label: string; value?: number; top: number; className: string }) => (
  <div>
    <div className="flex items-baseline justify-between gap-2">
      <dt className="text-sm">{label}</dt>
      <dd className="text-2xl figure">{value ?? '–'}</dd>
    </div>
    <div aria-hidden className="mt-1 h-2 overflow-hidden rounded-full bg-line">
      <div
        className={`h-full rounded-full ${className}`}
        style={{ width: `${top ? ((value ?? 0) / top) * 100 : 0}%` }}
      />
    </div>
  </div>
)
