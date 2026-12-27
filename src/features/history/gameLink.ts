import type { Game } from '../../../shared/stats'

/** Matches scored here open their scorecard. Older ones open what is known about them. */
export const gameLink = (g: Game) => (g.matchId ? `/m/${g.matchId}` : `/results/${g.key}`)
