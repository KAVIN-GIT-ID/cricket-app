import type { Career, PlayerProfile } from '../../../shared/types'
import { FigureList } from '../../components/FigureList'
import { dayText, decimal } from '../../components/format'
import { Section } from '../../components/Section'
import { StatsTable } from '../../components/StatsTable'

/** "All rounder, right hand bat, right arm medium", from whichever parts are known. */
export const styleText = (p: PlayerProfile | null) =>
  [p?.role, p?.bats, p?.bowls]
    .filter((x): x is string => !!x)
    .map((x, n) => (n ? x.toLowerCase() : x[0] + x.slice(1).toLowerCase()))
    .join(', ')

const withId = <T,>(rows: T[], id: (row: T) => string) => rows.map((row) => ({ ...row, id: id(row) }))
const rate = (n: number | null) => decimal(n)

/** Everything STUMPS records for a player, including matches for other teams. */
export function CareerSection({ career }: { career: Career }) {
  const formats = withId(career.formats, (f) => f.name)
  const bowled = formats.filter((f) => f.bowlInnings > 0)
  const years = withId(career.years, (y) => y.year)
  const sum = (key: 'matches' | 'runs' | 'wickets' | 'catches') => formats.reduce((n, f) => n + f[key], 0)
  if (!formats.length && !career.teams.length && !career.tournaments.length) return null
  return (
    <Section
      title="Career, all teams"
      note={`From STUMPS on ${dayText(career.asOf)}.${career.teams.length > 1 ? ' Includes matches for other teams.' : ''}`}
    >
      <div className="grid grid-cols-1 gap-6">
        {formats.length > 0 && (
          <FigureList
            items={[
              { label: 'Matches', value: sum('matches') },
              { label: 'Runs', value: sum('runs') },
              { label: 'Wickets', value: sum('wickets') },
              { label: 'Catches', value: sum('catches') },
              { label: 'Match awards', value: career.awards },
              { label: 'Teams', value: career.teams.length || '–' },
            ]}
          />
        )}
        <div className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-2">
          {formats.length > 0 && (
            <div className="overflow-hidden card">
              <StatsTable
                title="Batting"
                rows={formats}
                name={(f) => f.name}
                columns={[
                  { short: 'Inns', full: 'Innings', value: (f) => f.innings },
                  { short: 'Runs', full: 'Runs', value: (f) => f.runs, strong: true },
                  { short: 'Avg', full: 'Average', value: (f) => rate(f.average) },
                  { short: 'SR', full: 'Strike rate', value: (f) => rate(f.strikeRate) },
                  { short: 'High', full: 'High score', value: (f) => f.high || '–' },
                ]}
              />
            </div>
          )}
          {bowled.length > 0 && (
            <div className="overflow-hidden card">
              <StatsTable
                title="Bowling"
                rows={bowled}
                name={(f) => f.name}
                columns={[
                  { short: 'Inns', full: 'Innings', value: (f) => f.bowlInnings },
                  { short: 'Wkts', full: 'Wickets', value: (f) => f.wickets, strong: true },
                  { short: 'Avg', full: 'Average', value: (f) => rate(f.bowlAverage) },
                  { short: 'Econ', full: 'Economy', value: (f) => rate(f.economy) },
                  { short: 'Best', full: 'Best bowling', value: (f) => f.best || '–' },
                ]}
              />
            </div>
          )}
          {years.length > 0 && (
            <div className="overflow-hidden card">
              <StatsTable
                title="Year"
                rows={years}
                name={(y) => y.year}
                columns={[
                  { short: 'Runs', full: 'Runs', value: (y) => y.runs, strong: true },
                  { short: 'High', full: 'High score', value: (y) => y.high || '–' },
                  { short: 'Wkts', full: 'Wickets', value: (y) => y.wickets, strong: true },
                  { short: 'Best', full: 'Best bowling', value: (y) => y.best || '–' },
                ]}
              />
            </div>
          )}
          {career.bestBatting.length > 0 && (
            <div className="overflow-hidden card">
              <StatsTable
                title="Most runs against"
                rows={withId(career.bestBatting, (b) => b.team)}
                name={(b) => b.team}
                columns={[
                  { short: 'Runs', full: 'Runs', value: (b) => b.runs, strong: true },
                  { short: 'SR', full: 'Strike rate', value: (b) => rate(b.strikeRate) },
                ]}
              />
            </div>
          )}
          {career.bestBowling.length > 0 && (
            <div className="overflow-hidden card">
              <StatsTable
                title="Most wickets against"
                rows={withId(career.bestBowling, (b) => b.team)}
                name={(b) => b.team}
                columns={[
                  { short: 'Wkts', full: 'Wickets', value: (b) => b.wickets, strong: true },
                  { short: 'Econ', full: 'Economy', value: (b) => rate(b.economy) },
                ]}
              />
            </div>
          )}
        </div>
        <Names title="Teams" list={career.teams} />
        <Names title="Tournaments" list={career.tournaments} />
      </div>
    </Section>
  )
}

const Names = ({ title, list }: { title: string; list: string[] }) =>
  list.length ? (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {list.map((x, n) => (
          <li key={n} className="rounded-md bg-sheet px-2.5 py-1 break-words shadow-sm">
            {x}
          </li>
        ))}
      </ul>
    </div>
  ) : null
