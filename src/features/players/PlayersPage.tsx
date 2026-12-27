import { useState } from 'react'
import { Link } from 'react-router'
import { PageStatus } from '../../components/feedback'
import { PageLayout } from '../../components/PageLayout'
import { Tabs } from '../../components/Tabs'
import { useDashboard } from '../dashboard/dashboardApi'
import { BOARDS, type Group, MIN_INNINGS, boardById, rank } from './boards'

const GROUPS: { value: Group; label: string }[] = [
  { value: 'bat', label: 'Batting' },
  { value: 'bowl', label: 'Bowling' },
  { value: 'field', label: 'Fielding' },
  { value: 'mvp', label: 'MVP' },
]

export function PlayersPage() {
  const { stats, error, refetch } = useDashboard()
  const [boardId, setBoardId] = useState('runs')
  if (!stats) return <PageStatus what="players" error={error} onRetry={refetch} />
  const board = boardById(boardId)
  const options = BOARDS.filter((b) => b.group === board.group)
  const ranked = rank(stats.players, board)
  const unranked = stats.players.filter((p) => !ranked.includes(p))
  return (
    <PageLayout
      title="Players"
      tabs={
        <Tabs
          label="Skill"
          options={GROUPS}
          value={board.group}
          onChange={(g) => setBoardId(BOARDS.find((b) => b.group === g)!.id)}
        />
      }
    >
      {options.length > 1 && (
        <div role="group" aria-label="Rank by" className="mb-4 flex flex-wrap gap-2">
          {options.map((b) => (
            <button
              key={b.id}
              aria-pressed={b === board}
              onClick={() => setBoardId(b.id)}
              className="min-h-11 rounded-md border border-line bg-white px-3 aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-white"
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
      {board.needs && (
        <p className="mb-3 text-sm text-soft">
          Players with at least {MIN_INNINGS} innings{board.lowIsGood ? '. Lower is better' : ''}.
        </p>
      )}
      {ranked.length === 0 && <p className="text-soft">Nobody yet.</p>}
      <ol className="divide-y divide-line rounded-lg border border-line bg-white empty:hidden">
        {ranked.map((p, n) => (
          <li key={p.id}>
            <Link to={`/players/${p.id}`} className="flex min-h-15 items-center gap-3 px-4 py-2 active:bg-field">
              <span className="w-6 shrink-0 text-soft tabular-nums">{n + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.name}</span>
                <span className="block text-sm text-soft">{board.detail(p.totals)}</span>
              </span>
              <span className="text-2xl font-semibold tabular-nums">{board.text(p.totals)}</span>
            </Link>
          </li>
        ))}
      </ol>
      {unranked.length > 0 && (
        <p className="mt-4 text-sm text-soft">
          Not ranked:{' '}
          {unranked.map((p, n) => (
            <span key={p.id}>
              {n > 0 && ', '}
              <Link to={`/players/${p.id}`} className="inline-block py-1.5 text-ink underline">
                {p.name}
              </Link>
            </span>
          ))}
        </p>
      )}
    </PageLayout>
  )
}
