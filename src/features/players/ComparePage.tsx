import { Link, useSearchParams } from 'react-router'
import { type PlayerStats, type Totals, powerRating } from '../../../shared/stats'
import { Avatar } from '../../components/Avatar'
import { PageStatus } from '../../components/feedback'
import { SelectField } from '../../components/fields'
import { PageLayout } from '../../components/PageLayout'
import { Section } from '../../components/Section'
import { useDashboard } from '../dashboard/dashboardApi'
import { type Line, compareLines, leads } from './compare'
import { boardById, rank } from './boards'

export function ComparePage() {
  const { stats, error, refetch } = useDashboard()
  const [params, setParams] = useSearchParams()
  if (!stats) return <PageStatus what="players" error={error} onRetry={refetch} />

  // Starts with the two most valuable players.
  const ranked = rank(stats.players, boardById('mvp'))
  const order = [...ranked, ...stats.players.filter((p) => !ranked.includes(p))]
  const find = (key: string) => stats.players.find((p) => p.id === params.get(key))
  const a = find('a') ?? order.find((p) => p !== find('b'))
  const b = find('b') ?? order.find((p) => p !== a)
  if (!a || !b)
    return (
      <PageLayout title="Compare players" back="/players">
        <p className="text-soft">You need two players in the team to compare.</p>
      </PageLayout>
    )
  const choose = (next: { a?: string; b?: string }) =>
    setParams({ a: a.id, b: b.id, ...next }, { replace: true, preventScrollReset: true })
  const groups = compareLines(powerRating(a, stats.players), powerRating(b, stats.players))
  const all = groups.flatMap((g) => g.lines)
  const count = (side: 'a' | 'b') => all.filter((l) => leads(l, a.totals, b.totals) === side).length
  const byName = stats.players.toSorted((x, y) => x.name.localeCompare(y.name))
  return (
    <PageLayout title="Compare players" back="/players" backLabel="Players">
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-6">
        <Pick
          label="First player"
          player={a}
          other={b}
          players={byName}
          ahead={count('a')}
          onPick={(id) => choose({ a: id })}
        />
        <Pick
          label="Second player"
          player={b}
          other={a}
          players={byName}
          ahead={count('b')}
          onPick={(id) => choose({ b: id })}
        />
      </div>
      <div className="grid gap-x-8 lg:grid-cols-2">
        {groups.map((g) => (
          <Section key={g.title} title={g.title}>
            <table className="w-full table-fixed overflow-hidden rounded-lg bg-white">
              <thead className="sr-only">
                <tr>
                  <th scope="col">{a.name}</th>
                  <th scope="col">Figure</th>
                  <th scope="col">{b.name}</th>
                </tr>
              </thead>
              <tbody>
                {g.lines.map((l) => (
                  <CompareRow key={l.label} line={l} a={a.totals} b={b.totals} />
                ))}
              </tbody>
            </table>
          </Section>
        ))}
      </div>
      <p className="text-sm text-soft">The better figure is in bold green. Averages mean more after five innings.</p>
    </PageLayout>
  )
}

function Pick({
  label,
  player,
  other,
  players,
  ahead,
  onPick,
}: {
  label: string
  player: PlayerStats
  other: PlayerStats
  players: PlayerStats[]
  ahead: number
  onPick: (id: string) => void
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-white p-3 text-center sm:p-5">
      <Link to={`/players/${player.id}`} className="mx-auto flex w-fit flex-col items-center gap-2 hover:underline">
        <Avatar player={player} size="xl" />
        <span className="text-lg font-semibold break-words sm:text-2xl">{player.name}</span>
      </Link>
      <p className="mb-3 text-soft">
        Ahead in <b className="text-ink tabular-nums">{ahead}</b>
      </p>
      <SelectField
        label={label}
        hideLabel
        value={player.id}
        onChange={(e) => onPick(e.target.value)}
        className="mx-auto max-w-xs"
      >
        {players.map((p) => (
          <option key={p.id} value={p.id} disabled={p === other}>
            {p.name}
          </option>
        ))}
      </SelectField>
    </div>
  )
}

function CompareRow({ line, a, b }: { line: Line; a: Totals; b: Totals }) {
  const lead = leads(line, a, b)
  const cell = (side: 'a' | 'b') => `w-1/3 py-3 text-xl tabular-nums ${lead === side ? 'font-semibold text-ours' : ''}`
  return (
    <tr className="border-b border-line last:border-0">
      <td className={`${cell('a')} pl-4`}>{line.text(a, 'a')}</td>
      <th scope="row" className="py-3 text-center text-sm font-normal text-soft">
        {line.label}
      </th>
      <td className={`${cell('b')} pr-4 text-right`}>{line.text(b, 'b')}</td>
    </tr>
  )
}
