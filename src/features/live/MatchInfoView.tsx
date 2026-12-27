import { plural } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'

export function MatchInfoView({ info }: { info: MatchInfo }) {
  const toss =
    info.tossWonBy === undefined
      ? `${info.sides[info.battingFirst].name} batted first`
      : `${info.sides[info.tossWonBy].name} won and chose to ${info.tossWonBy === info.battingFirst ? 'bat' : 'bowl'}`
  const facts = [
    ['Date', new Date(info.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })],
    ['Format', `${plural(info.overs, 'over')} a side`],
    ['Toss', toss],
    ['Free hit', info.freeHit ? 'After a no-ball' : 'Not used'],
  ]
  return (
    <div className="bg-sheet lg:overflow-hidden lg:rounded-2xl lg:border-0 lg:border-line">
      <dl>
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-b border-line px-4 py-3">
            <dt className="text-soft">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {info.sides.map((s) => (
        <section key={s.id}>
          <h2 className="border-b border-line bg-sheet px-4 py-2.5 font-semibold">{s.name}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 p-4">
            {s.players.map((p) => (
              <li key={p.id} className="truncate">
                {p.name}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
