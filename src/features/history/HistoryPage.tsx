import { useState } from 'react'
import { useSearchParams } from 'react-router'
import type { Outcome } from '../../../shared/stats'
import { PageStatus } from '../../components/feedback'
import { TextField } from '../../components/fields'
import { PageLayout } from '../../components/PageLayout'
import { Tabs } from '../../components/Tabs'
import { useIsScorer } from '../auth/authApi'
import { useDashboard } from '../dashboard/dashboardApi'
import { ImportButton } from './ImportButton'
import { ResultCard } from './ResultCard'

type Filter = 'all' | 'won' | 'lost' | 'other'
const groupOf = (o: Outcome): Filter => (o === 'won' || o === 'lost' ? o : 'other')

export function HistoryPage() {
  const { data, stats, error, refetch } = useDashboard()
  const scorer = useIsScorer()
  const [filter, setFilter] = useState<Filter>('all')
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('find') ?? '')
  if (!data || !stats) return <PageStatus what="results" error={error} onRetry={refetch} />
  const found = stats.games.filter((g) => g.opponent.toLowerCase().includes(search.trim().toLowerCase()))
  const count = (f: Filter) => found.filter((g) => groupOf(g.outcome) === f).length
  const shown = found.filter((g) => filter === 'all' || groupOf(g.outcome) === filter)
  return (
    <PageLayout
      title="Results"
      tabs={
        <Tabs
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `All ${found.length}` },
            { value: 'won', label: `Won ${count('won')}` },
            { value: 'lost', label: `Lost ${count('lost')}` },
            { value: 'other', label: `Other ${count('other')}` },
          ]}
        />
      }
    >
      <TextField
        hideLabel
        label="Find an opponent"
        placeholder="Find an opponent"
        type="search"
        className="mb-4 sm:max-w-md"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {shown.length === 0 && <p className="mb-6 text-soft">No matches found.</p>}
      <ul className="mb-4 card-grid empty:hidden">
        {shown.map((g) => (
          <li key={g.key}>
            <ResultCard game={g} teamName={data.team!.name} />
          </li>
        ))}
      </ul>
      <p className="mb-6 text-sm text-soft">
        Matches scored in this app open a full scorecard. Older matches from STUMPS have team scores but no player
        scores.
      </p>
      {scorer && <ImportButton />}
    </PageLayout>
  )
}
