import { BALLS_PER_OVER, apply, ballLabel, emptyState, plural, scoreText } from './scoring'
import type { Ball, EventBody, MatchSetup, WicketKind } from './types'

export type BallNote = {
  type: 'ball'
  key: number
  /** Over and ball, such as 1.4. Wides and no-balls share the number of the ball bowled again. */
  at: string
  title: string
  text: string
  label: string
  wicket: boolean
  boundary: boolean
}
export type OverNote = { type: 'over'; key: number; over: number; runs: number; score: string }
export type Note = BallNote | OverNote

const HOW: Record<WicketKind, (bowler: string, fielder?: string) => string> = {
  bowled: (b) => `bowled by ${b}`,
  caught: (b, f) =>
    !f ? `caught, bowled ${b}` : f === b ? `caught and bowled by ${b}` : `caught by ${f}, bowled ${b}`,
  lbw: (b) => `lbw to ${b}`,
  runout: (_, f) => (f ? `run out by ${f}` : 'run out'),
  stumped: (b, f) => (f ? `stumped by ${f}, bowled ${b}` : `stumped, bowled ${b}`),
  hitwicket: (b) => `hit wicket, bowled ${b}`,
  obstructing: () => 'obstructing the field',
}

function runsText(b: Ball): string {
  const extra = b.b ? plural(b.b, 'bye') : b.lb ? plural(b.lb, 'leg bye') : ''
  const bat = b.bat === 6 ? 'SIX' : b.bat === 4 ? 'FOUR' : b.bat ? plural(b.bat, 'run') : ''
  if (b.delivery === 'wd') return b.wd ? `Wide, plus ${plural(b.wd, 'run')}` : 'Wide'
  if (b.delivery === 'nb') return ['No-ball', bat || extra].filter(Boolean).join(', ')
  return bat || extra || 'No run'
}

/** Says in words only what the scorer recorded. One list per innings, oldest first. */
export function commentary(setup: MatchSetup, events: EventBody[]): Note[][] {
  const names = new Map(setup.sides.flatMap((s) => s.players.map((p) => [p.id, p.name])))
  const name = (id?: string | null) => (id ? (names.get(id) ?? 'Unknown') : '')
  const state = emptyState()
  const all: Note[][] = []
  events.forEach((e, key) => {
    const before = state.innings.at(-1)
    if (e.type !== 'ball' || !before) {
      apply(setup, state, e)
      if (e.type === 'start') all.push([])
      return
    }
    const { legal, freeHit } = before
    const striker = name(before.striker)
    const bowler = name(before.bowler)
    apply(setup, state, e)
    const i = state.innings.at(-1)!
    const notes = all.at(-1)!
    const parts = [`${runsText(e)}.`]
    if (freeHit) parts.unshift('Free hit.')
    if (e.wicket) {
      const out = i.batters.find((b) => b.id === e.wicket!.out)!
      const how = HOW[e.wicket.kind](bowler, name(e.wicket.fielder) || undefined)
      if (parts.at(-1) === 'No run.') parts.pop()
      parts.push(`OUT! ${name(out.id)} ${how}, for ${out.runs} (${out.balls}).`)
    }
    notes.push({
      type: 'ball',
      key,
      at: `${Math.floor(legal / BALLS_PER_OVER)}.${(legal % BALLS_PER_OVER) + 1}`,
      title: `${bowler} to ${striker}`,
      text: parts.join(' '),
      label: ballLabel(e),
      wicket: !!e.wicket,
      boundary: e.bat === 4 || e.bat === 6,
    })
    const over = i.overs.at(-1)!
    if (over.legal === BALLS_PER_OVER)
      notes.push({ type: 'over', key: key + 0.5, over: i.overs.length, runs: over.runs, score: scoreText(i) })
  })
  return all
}
