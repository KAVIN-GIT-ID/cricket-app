import { useState } from 'react'
import { Link } from 'react-router'
import type { Game, Outcome, Score } from '../../../shared/stats'
import { PageStatus } from '../../components/feedback'
import { TextField } from '../../components/fields'
import { dayText } from '../../components/format'
import { OutcomeBadge } from '../../components/OutcomeBadge'
import { PageLayout } from '../../components/PageLayout'
import { Tabs } from '../../components/Tabs'
import { useIsScorer } from '../auth/authApi'
import { useDashboard } from '../dashboard/dashboardApi'
import { gameLink } from './gameLink'
import { ImportButton } from './ImportButton'

type Filter = 'all' | 'won' | 'lost' | 'other'
const groupOf = (o: Outcome): Filter => (o === 'won' || o === 'lost' ? o : 'other')

export function HistoryPage() {
  const { data, stats, error, refetch } = useDashboard()
  const scorer = useIsScorer()
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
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
          <li key={g.key} className="overflow-hidden rounded-lg border border-line bg-white">
            <Link to={gameLink(g)} className="block h-full hover:bg-field active:bg-field">
              <Row game={g} teamName={data.team!.name} />
            </Link>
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

function Row({ game: g, teamName }: { game: Game; teamName: string }) {
  return (
    <div className="p-4">
      <p className="mb-1.5 flex items-start justify-between gap-3 text-sm text-soft">
        {dayText(g.playedOn)}
        <OutcomeBadge outcome={g.outcome} />
      </p>
      <Line name={teamName} score={g.us} strong />
      <Line name={g.opponent} score={g.them} />
      <p className="mt-1 text-soft">{g.result || 'Match was not finished'}</p>
      <p className="mt-1 font-semibold underline">{g.matchId ? 'See full scorecard' : 'See match details'}</p>
    </div>
  )
}

const Line = ({ name, score, strong }: { name: string; score: Score | null; strong?: boolean }) => (
  <p className="flex justify-between gap-4 text-lg">
    <span className={`truncate ${strong ? 'font-semibold' : ''}`}>{name}</span>
    <span className="shrink-0 text-xl font-semibold tabular-nums">
      {score ? `${score.runs}/${score.wickets}` : 'No score'}
    </span>
  </p>
)
