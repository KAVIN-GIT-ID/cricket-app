import type { PlayerStats } from '../../../shared/stats'
import { boardById, rank } from '../players/boards'

const TITLES = [
  { id: 'runs', title: 'Most runs' },
  { id: 'wickets', title: 'Most wickets' },
  { id: 'catches', title: 'Most catches' },
  { id: 'mvp', title: 'Most valuable' },
  { id: 'high', title: 'Highest score' },
  { id: 'batSr', title: 'Best strike rate' },
  { id: 'sixes', title: 'Most sixes' },
  { id: 'fours', title: 'Most fours' },
  { id: 'best', title: 'Best bowling' },
  { id: 'economy', title: 'Best economy' },
]

export type Leader = { player: PlayerStats; titles: { title: string; figure: string }[] }

/** Everyone who leads a ranking, once each, with all the rankings they lead. Most titles first. */
export function leadersOf(players: PlayerStats[]): Leader[] {
  const found = new Map<string, Leader>()
  for (const { id, title } of TITLES) {
    const board = boardById(id)
    const [player] = rank(players, board)
    if (!player) continue
    const leader = found.get(player.id) ?? { player, titles: [] }
    leader.titles.push({ title, figure: board.text(player.totals) })
    found.set(player.id, leader)
  }
  return [...found.values()].toSorted((a, b) => b.titles.length - a.titles.length)
}
