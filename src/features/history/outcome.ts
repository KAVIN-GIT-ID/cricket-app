import type { PastMatchItem } from './historyApi'

export type Outcome = 'won' | 'lost' | 'none'

export function outcomeOf(m: PastMatchItem): Outcome {
  if (!m.result.includes(' won ')) return 'none'
  return m.result.toLowerCase().startsWith(`${m.teamName.toLowerCase()} won `) ? 'won' : 'lost'
}
