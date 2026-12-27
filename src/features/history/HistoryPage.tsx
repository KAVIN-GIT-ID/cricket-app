import { useState } from 'react'
import { ErrorText, Loading } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { Tabs } from '../../components/Tabs'
import { errorMessage } from '../../services/baseApi'
import { type PastMatchItem, useHistoryQuery } from './historyApi'
import { ImportButton } from './ImportButton'
import { type Outcome, outcomeOf } from './outcome'

const BADGE: Record<Outcome, { text: string; look: string }> = {
  won: { text: 'Won', look: 'bg-board text-white' },
  lost: { text: 'Lost', look: 'bg-ball text-white' },
  none: { text: 'No result', look: 'border border-line text-soft' },
}

export function HistoryPage() {
  const { data, error, isLoading } = useHistoryQuery()
  const [filter, setFilter] = useState<'all' | Outcome>('all')
  const rows = (data ?? []).map((m) => ({ ...m, outcome: outcomeOf(m) }))
  const count = (o: Outcome) => rows.filter((m) => m.outcome === o).length
  return (
    <PageLayout title="Past results" back="/">
      <ErrorText>{errorMessage(error)}</ErrorText>
      {isLoading && <Loading what="results" />}
      {rows.length > 0 && (
        <>
          <Tabs
            label="Show"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All ${rows.length}` },
              { value: 'won', label: `Won ${count('won')}` },
              { value: 'lost', label: `Lost ${count('lost')}` },
              { value: 'none', label: `No result ${count('none')}` },
            ]}
          />
          <ul className="mb-8 divide-y divide-line rounded-lg border border-line bg-white">
            {rows
              .filter((m) => filter === 'all' || m.outcome === filter)
              .map((m) => (
                <PastRow key={m.key} match={m} outcome={m.outcome} />
              ))}
          </ul>
        </>
      )}
      {data?.length === 0 && (
        <p className="mb-4 text-soft">No past results yet. Import a file to add your team and its old matches.</p>
      )}
      <ImportButton />
    </PageLayout>
  )
}

function PastRow({ match: m, outcome }: { match: PastMatchItem; outcome: Outcome }) {
  const day = new Date(`${m.playedOn}T00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const badge = BADGE[outcome]
  return (
    <li className="p-4">
      <p className="mb-1.5 flex items-start justify-between gap-3 text-sm text-soft">
        <span>
          {[day, m.format, m.stage !== 'Open Match' && m.stage, m.tournament, m.ground].filter(Boolean).join(', ')}
        </span>
        <span className={`shrink-0 rounded-sm px-2 py-0.5 font-semibold ${badge.look}`}>{badge.text}</span>
      </p>
      {m.sides.map((s, i) => (
        <p key={i} className="flex justify-between gap-4 text-lg">
          <span className={`truncate ${s.name === m.teamName ? 'font-semibold' : ''}`}>{s.name}</span>
          <span className="shrink-0 font-board text-xl tabular-nums">{s.score || 'No score'}</span>
        </p>
      ))}
      <p className="mt-1 text-soft">{m.result || (m.finished ? 'Result not recorded' : 'Match was not finished')}</p>
    </li>
  )
}
