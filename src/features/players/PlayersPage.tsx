import { useState } from 'react'
import { Link } from 'react-router'
import type { PlayerStats } from '../../../shared/stats'
import { Avatar } from '../../components/Avatar'
import { ButtonLink } from '../../components/Button'
import { PageStatus } from '../../components/feedback'
import { CompareIcon } from '../../components/icons'
import { PageLayout } from '../../components/PageLayout'
import { StatsTable } from '../../components/StatsTable'
import { Tabs } from '../../components/Tabs'
import { useDashboard } from '../dashboard/dashboardApi'
import { BOARDS, type Board, GROUP_FACTS, type Group, MIN_INNINGS, boardById, rank } from './boards'
import { ChampionCard } from './ChampionCard'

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
  const [best, ...rest] = ranked
  return (
    <PageLayout
      title="Players"
      action={
        <ButtonLink to="/players/compare" variant="onDark" tight className="gap-2 px-3">
          <CompareIcon />
          Compare
        </ButtonLink>
      }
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
        <div
          role="group"
          aria-label="Rank by"
          className="-mx-4 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0 xl:hidden"
        >
          {options.map((b) => (
            <button
              key={b.id}
              aria-pressed={b === board}
              onClick={() => setBoardId(b.id)}
              className="min-h-11 shrink-0 rounded-full border border-line bg-white px-4 aria-pressed:border-board aria-pressed:bg-board aria-pressed:text-white"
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
      {!best && <p className="text-soft">Nobody yet.</p>}
      {best && (
        <div className="2xl:grid 2xl:grid-cols-[20rem_minmax(0,1fr)] 2xl:items-start 2xl:gap-6">
          <ChampionCard player={best} board={board} />
          <ol start={2} className="mt-3 grid gap-2.5 md:grid-cols-2 lg:gap-3 xl:hidden">
            {rest.map((p, n) => (
              <li key={p.id} className="min-w-0">
                <RankRow player={p} place={n + 2} board={board} />
              </li>
            ))}
          </ol>
          <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-line bg-white xl:block 2xl:mt-0">
            <StatsTable
              title="Player"
              middle
              rows={ranked}
              name={(p, n) => (
                <Link to={`/players/${p.id}`} className="-my-1 flex items-center gap-3 hover:underline">
                  <span className="w-6 text-right font-normal text-soft tabular-nums">{n + 1}</span>
                  <Avatar player={p} />
                  <span className="min-w-0">{p.name}</span>
                </Link>
              )}
              columns={[
                ...GROUP_FACTS[board.group].map((f) => ({
                  short: f.full,
                  full: f.full,
                  value: (p: PlayerStats) => f.text(p.totals),
                })),
                ...options.map((b) => ({
                  short: b.label,
                  full: b.label,
                  value: (p: PlayerStats) => b.text(p.totals),
                  strong: b === board,
                  onSort: () => setBoardId(b.id),
                })),
              ]}
            />
          </div>
        </div>
      )}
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

const RankRow = ({ player: p, place, board }: { player: PlayerStats; place: number; board: Board }) => (
  <Link
    to={`/players/${p.id}`}
    className="flex min-h-20 items-center gap-3 rounded-xl border border-line bg-white p-3 hover:bg-field active:bg-field"
  >
    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-total font-semibold text-name tabular-nums">
      {place}
    </span>
    <Avatar player={p} />
    <span className="min-w-0 flex-1">
      <span className="block truncate font-semibold">{p.name}</span>
      <span className="block text-sm text-soft">{board.detail(p.totals)}</span>
    </span>
    <span className="shrink-0 text-2xl font-semibold text-name tabular-nums">{board.text(p.totals)}</span>
  </Link>
)
