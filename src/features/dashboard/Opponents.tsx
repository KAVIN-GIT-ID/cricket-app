import { useState } from 'react'
import { Link } from 'react-router'
import type { Dashboard, Outcome } from '../../../shared/stats'
import { Button } from '../../components/Button'
import { TextField } from '../../components/fields'
import { dayText } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { Section } from '../../components/Section'
import { gameLink } from '../history/gameLink'

type Opponent = Dashboard['opponents'][number]
type Filter = 'all' | 'ahead' | 'level' | 'behind'

const FIRST = 12
const standing = (o: Opponent): Filter => (o.won > o.lost ? 'ahead' : o.won < o.lost ? 'behind' : 'level')
const record = (o: Opponent): Outcome[] => [
  ...Array<Outcome>(o.won).fill('won'),
  ...Array<Outcome>(o.tied).fill('tied'),
  ...Array<Outcome>(o.lost).fill('lost'),
]

/** Every team we have met, as small cards that can be searched and filtered. */
export function Opponents({ list }: { list: Opponent[] }) {
  const [all, setAll] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const found = list.filter((o) => o.name.toLowerCase().includes(search.trim().toLowerCase()))
  const matching = found.filter((o) => filter === 'all' || standing(o) === filter)
  const shown = all ? matching : matching.slice(0, FIRST)
  const chips: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'ahead', label: 'Ahead' },
    { value: 'level', label: 'Level' },
    { value: 'behind', label: 'Behind' },
  ]
  return (
    <Section title="Against each team" note={`${list.length} opponents, most played first`}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <TextField
          hideLabel
          label="Find a team"
          placeholder="Find a team"
          type="search"
          className="w-full sm:w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div role="group" aria-label="Our record" className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={filter === c.value}
              onClick={() => setFilter(c.value)}
              className="min-h-11 rounded-full border border-line bg-white px-3.5 text-sm font-semibold hover:border-board aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-white"
            >
              {c.label}{' '}
              <span className="font-normal tabular-nums">
                {c.value === 'all' ? found.length : found.filter((o) => standing(o) === c.value).length}
              </span>
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 && <p className="py-4 text-soft">No teams found.</p>}
      <ul className="grid gap-3 empty:hidden sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
        {shown.map((o) => (
          <li key={o.name}>
            <Link
              to={o.played === 1 ? gameLink(o.last) : `/results?find=${encodeURIComponent(o.name)}`}
              className="flex h-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-xs hover:border-board"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold text-name">{o.name}</span>
                <span className="block text-sm text-soft">{dayText(o.last.playedOn)}</span>
              </span>
              <span className="flex max-w-24 shrink-0 flex-wrap justify-end gap-1">
                {record(o).map((outcome, n) => (
                  <OutcomeBadge key={n} short outcome={outcome} />
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {matching.length > FIRST && (
        <div className="mt-4 text-center">
          <Button variant="outline" className="w-full sm:w-auto sm:px-8" onClick={() => setAll(!all)}>
            {all ? 'Show fewer' : `Show all ${matching.length}`}
          </Button>
        </div>
      )}
    </Section>
  )
}
