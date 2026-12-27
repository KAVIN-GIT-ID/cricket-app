import type { Ball, EventBody, MatchEvent, MatchSetup, MatchSummary, Side, WicketKind } from './types'
import { WICKETS } from './types'

export const BALLS_PER_OVER = 6
export const MAX_EVENTS = 2500

export type Batter = {
  id: string
  runs: number
  balls: number
  fours: number
  sixes: number
  status: 'in' | 'out' | 'retired'
  dismissal?: { kind: WicketKind; bowler: string; fielder?: string }
}

export type Bowler = {
  id: string
  balls: number
  runs: number
  wickets: number
  maidens: number
  wides: number
  noBalls: number
  /** Legal balls with nothing charged to the bowler. */
  dots: number
}

export type OverLog = { bowler: string; balls: string[]; runs: number; legal: number; conceded: number }

export type Innings = {
  /** Index of the batting side in `sides`. */
  batting: 0 | 1
  runs: number
  wickets: number
  legal: number
  extras: { wd: number; nb: number; b: number; lb: number }
  batters: Batter[]
  bowlers: Bowler[]
  overs: OverLog[]
  falls: { wicket: number; runs: number; legal: number; id: string }[]
  partnership: { runs: number; balls: number }
  striker: string | null
  nonStriker: string | null
  bowler: string | null
  freeHit: boolean
  closed: boolean
}

/** What the scorer has to do next. */
export type Phase = 'start' | 'batter' | 'bowler' | 'ball' | 'done'

export type MatchState = { innings: Innings[]; phase: Phase; result: string | null; target: number | null }

export class ScoringError extends Error {}

const fail = (message: string): never => {
  throw new ScoringError(message)
}

export const oversText = (legal: number) => `${Math.floor(legal / BALLS_PER_OVER)}.${legal % BALLS_PER_OVER}`
export const scoreText = (i: Innings) => `${i.runs}/${i.wickets} (${oversText(i.legal)})`
export const runRate = (runs: number, legal: number) => (legal ? ((runs * BALLS_PER_OVER) / legal).toFixed(2) : '0.00')
export const strikeRate = (runs: number, balls: number) => (balls ? ((runs * 100) / balls).toFixed(1) : '0.0')
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export const battingSide = (setup: MatchSetup, i: Innings): Side => setup.sides[i.batting]
export const bowlingSide = (setup: MatchSetup, i: Innings): Side => setup.sides[i.batting === 0 ? 1 : 0]

/** Which side bats in the innings with this index. */
export const sideForInnings = (setup: MatchSetup, index: number): 0 | 1 =>
  index === 0 ? setup.battingFirst : setup.battingFirst === 0 ? 1 : 0

export const currentInnings = (s: MatchState): Innings | null => {
  const last = s.innings[s.innings.length - 1]
  return last && !last.closed ? last : null
}

/** Batters who can still come in, including anyone who retired hurt. */
export const availableBatters = (setup: MatchSetup, i: Innings) =>
  battingSide(setup, i).players.filter((p) => {
    const b = i.batters.find((x) => x.id === p.id)
    return !b || b.status === 'retired'
  })

/** Everyone except the bowler of the over just finished. */
export const availableBowlers = (setup: MatchSetup, i: Innings) => {
  const previous = i.overs[i.overs.length - 1]?.bowler
  return bowlingSide(setup, i).players.filter((p) => p.id !== previous)
}

export function allowedWickets(delivery: Ball['delivery'], freeHit: boolean): WicketKind[] {
  if (delivery === 'nb' || freeHit) return ['runout', 'obstructing']
  if (delivery === 'wd') return ['stumped', 'runout', 'hitwicket', 'obstructing']
  return [...WICKETS]
}

export const ballRuns = (b: Ball) =>
  b.bat + b.b + b.lb + (b.delivery === 'wd' ? 1 + b.wd : 0) + (b.delivery === 'nb' ? 1 : 0)

export function ballLabel(b: Ball): string {
  const parts: string[] = []
  if (b.delivery === 'wd') parts.push(b.wd ? `${b.wd + 1}wd` : 'wd')
  if (b.delivery === 'nb') parts.push(b.bat ? `nb${b.bat}` : 'nb')
  if (b.b) parts.push(`${b.b}b`)
  if (b.lb) parts.push(`${b.lb}lb`)
  if (b.delivery === 'legal' && b.bat) parts.push(String(b.bat))
  if (b.wicket) parts.push('W')
  return parts.join('+') || '0'
}

const newInnings = (batting: 0 | 1): Innings => ({
  batting,
  runs: 0,
  wickets: 0,
  legal: 0,
  extras: { wd: 0, nb: 0, b: 0, lb: 0 },
  batters: [],
  bowlers: [],
  overs: [],
  falls: [],
  partnership: { runs: 0, balls: 0 },
  striker: null,
  nonStriker: null,
  bowler: null,
  freeHit: false,
  closed: false,
})

function bringIn(i: Innings, id: string) {
  const existing = i.batters.find((b) => b.id === id)
  if (existing) existing.status = 'in'
  else i.batters.push({ id, runs: 0, balls: 0, fours: 0, sixes: 0, status: 'in' })
}

function setBowler(i: Innings, id: string) {
  i.bowler = id
  if (!i.bowlers.some((b) => b.id === id))
    i.bowlers.push({ id, balls: 0, runs: 0, wickets: 0, maidens: 0, wides: 0, noBalls: 0, dots: 0 })
  i.overs.push({ bowler: id, balls: [], runs: 0, legal: 0, conceded: 0 })
}

const swapEnds = (i: Innings) => {
  ;[i.striker, i.nonStriker] = [i.nonStriker, i.striker]
}

function closeInnings(setup: MatchSetup, s: MatchState, i: Innings) {
  i.closed = true
  i.freeHit = false
  if (s.innings.length === 1) {
    s.target = i.runs + 1
    s.phase = 'start'
    return
  }
  s.phase = 'done'
  const first = s.innings[0]
  if (i.runs > first.runs) {
    const left = battingSide(setup, i).players.length - 1 - i.wickets
    s.result = `${battingSide(setup, i).name} won by ${plural(left, 'wicket')}`
  } else if (i.runs === first.runs) s.result = 'Match tied'
  else s.result = `${battingSide(setup, first).name} won by ${plural(first.runs - i.runs, 'run')}`
}

function nextPhase(setup: MatchSetup, s: MatchState, i: Innings) {
  const chased = s.innings.length === 2 && i.runs >= s.target!
  const vacant = !i.striker || !i.nonStriker
  const allOut = vacant && availableBatters(setup, i).length === 0
  if (chased || allOut || i.legal >= setup.overs * BALLS_PER_OVER) return closeInnings(setup, s, i)
  s.phase = vacant ? 'batter' : !i.bowler ? 'bowler' : 'ball'
}

function playBall(setup: MatchSetup, s: MatchState, i: Innings, ball: Ball) {
  const { delivery, wicket } = ball
  if (delivery === 'wd' && (ball.bat || ball.b || ball.lb)) fail('A wide cannot have bat runs, byes or leg byes')
  if (delivery !== 'wd' && ball.wd) fail('Wide runs need a wide')
  if ([ball.bat, ball.b, ball.lb].filter(Boolean).length > 1)
    fail('Runs must be from the bat, byes or leg byes, not a mix')

  const batter = i.batters.find((b) => b.id === i.striker)!
  const bowler = i.bowlers.find((b) => b.id === i.bowler)!
  const over = i.overs[i.overs.length - 1]

  if (wicket) {
    if (!allowedWickets(delivery, i.freeHit).includes(wicket.kind)) fail('That dismissal is not possible on this ball')
    if (wicket.out !== i.striker && wicket.out !== i.nonStriker) fail('That batter is not at the crease')
    const eitherEnd = wicket.kind === 'runout' || wicket.kind === 'obstructing'
    if (!eitherEnd) {
      if (wicket.out !== i.striker) fail('Only the striker can be out that way')
      if (ball.bat || ball.b || ball.lb || ball.wd) fail('No runs can be scored with that dismissal')
    }
    if (wicket.fielder && !bowlingSide(setup, i).players.some((p) => p.id === wicket.fielder)) fail('Unknown fielder')
  }

  const total = ballRuns(ball)
  const conceded = total - ball.b - ball.lb
  const legal = delivery === 'legal'

  i.runs += total
  i.partnership.runs += total
  i.extras.b += ball.b
  i.extras.lb += ball.lb
  if (delivery === 'wd') {
    i.extras.wd += 1 + ball.wd
    bowler.wides += 1 + ball.wd
  }
  if (delivery === 'nb') {
    i.extras.nb += 1
    bowler.noBalls += 1
  }
  if (delivery !== 'wd') {
    batter.balls++
    batter.runs += ball.bat
    if (ball.bat === 4) batter.fours++
    if (ball.bat === 6) batter.sixes++
    i.partnership.balls++
  }
  bowler.runs += conceded
  over.runs += total
  over.conceded += conceded
  over.balls.push(ballLabel(ball))
  if (legal) {
    i.legal++
    bowler.balls++
    if (conceded === 0) bowler.dots++
    over.legal++
  }

  if (setup.freeHit) {
    if (delivery === 'nb') i.freeHit = true
    else if (legal) i.freeHit = false
  }

  if (wicket) {
    const out = i.batters.find((b) => b.id === wicket.out)!
    out.status = 'out'
    out.dismissal = { kind: wicket.kind, bowler: bowler.id, fielder: wicket.fielder }
    i.wickets++
    if (wicket.kind !== 'runout' && wicket.kind !== 'obstructing') bowler.wickets++
    i.falls.push({ wicket: i.wickets, runs: i.runs, legal: i.legal, id: out.id })
    i.partnership = { runs: 0, balls: 0 }
    if (i.striker === out.id) i.striker = null
    else i.nonStriker = null
  }

  if ((ball.bat + ball.b + ball.lb + ball.wd) % 2 === 1) swapEnds(i)

  if (over.legal === BALLS_PER_OVER) {
    if (over.conceded === 0) bowler.maidens++
    swapEnds(i)
    i.bowler = null
  }
  nextPhase(setup, s, i)
}

/** Changes `s` in place. Use `replay` unless you need the state between events. */
export function apply(setup: MatchSetup, s: MatchState, e: EventBody) {
  if (s.phase === 'done') fail('The match is over')
  if (e.type === 'abandon') {
    const i = currentInnings(s)
    if (i) i.closed = true
    s.phase = 'done'
    s.result = 'No result'
    return
  }
  if (e.type === 'start') {
    if (s.phase !== 'start') fail('An innings is already in progress')
    const i = newInnings(sideForInnings(setup, s.innings.length))
    const isBatter = (id: string) => battingSide(setup, i).players.some((p) => p.id === id)
    if (e.striker === e.nonStriker || !isBatter(e.striker) || !isBatter(e.nonStriker))
      fail('Pick two different openers')
    if (!bowlingSide(setup, i).players.some((p) => p.id === e.bowler)) fail('Unknown bowler')
    bringIn(i, e.striker)
    bringIn(i, e.nonStriker)
    i.striker = e.striker
    i.nonStriker = e.nonStriker
    setBowler(i, e.bowler)
    s.innings.push(i)
    s.phase = 'ball'
    return
  }

  const i = currentInnings(s) ?? fail('Start the innings first')
  switch (e.type) {
    case 'ball':
      if (s.phase !== 'ball') fail('Choose the next player first')
      return playBall(setup, s, i, e)
    case 'batter':
      if (s.phase !== 'batter') fail('No new batter is needed')
      if (!availableBatters(setup, i).some((p) => p.id === e.id)) fail('That batter cannot come in')
      bringIn(i, e.id)
      if (!i.striker) i.striker = e.id
      else i.nonStriker = e.id
      return nextPhase(setup, s, i)
    case 'bowler':
      if (s.phase !== 'bowler') fail('The over is not finished')
      if (!availableBowlers(setup, i).some((p) => p.id === e.id)) fail('That bowler cannot bowl this over')
      setBowler(i, e.id)
      s.phase = 'ball'
      return
    case 'swap':
      if (!i.striker || !i.nonStriker) fail('Bring in the new batter first')
      return swapEnds(i)
    case 'retire': {
      if (s.phase !== 'ball' || (e.id !== i.striker && e.id !== i.nonStriker)) fail('That batter is not at the crease')
      // Checked before leaving, so a batter cannot be their own replacement.
      if (!availableBatters(setup, i).length) fail('There is nobody left to come in')
      i.batters.find((b) => b.id === e.id)!.status = 'retired'
      if (i.striker === e.id) i.striker = null
      else i.nonStriker = null
      i.partnership = { runs: 0, balls: 0 }
      return nextPhase(setup, s, i)
    }
    case 'endInnings':
      return closeInnings(setup, s, i)
  }
}

export const emptyState = (): MatchState => ({ innings: [], phase: 'start', result: null, target: null })

/** The whole match is always recalculated from its events, so undo is just dropping the last one. */
export function replay(setup: MatchSetup, events: EventBody[]): MatchState {
  const s = emptyState()
  for (const e of events) apply(setup, s, e)
  return s
}

export function chaseText(setup: MatchSetup, s: MatchState): string | null {
  const i = s.innings[1]
  if (!i || i.closed || !s.target) return null
  const need = s.target - i.runs
  const left = setup.overs * BALLS_PER_OVER - i.legal
  return `${battingSide(setup, i).name} need ${plural(need, 'run')} from ${plural(left, 'ball')}`
}

export function summarise(setup: MatchSetup, s: MatchState): MatchSummary {
  const scores: [string, string] = ['', '']
  for (const i of s.innings) scores[i.batting] = scoreText(i)
  const next = setup.sides[sideForInnings(setup, s.innings.length ? 1 : 0)].name
  const text =
    s.result ??
    chaseText(setup, s) ??
    (s.innings.length === 0
      ? `${next} to bat first`
      : s.phase === 'start'
        ? `${next} need ${s.target} to win`
        : `${battingSide(setup, s.innings[0]).name} batting`)
  return { status: s.phase === 'done' ? 'done' : s.innings.length ? 'live' : 'upcoming', scores, text }
}

/** Turns untrusted JSON into a clean event, keeping only known fields. */
export function parseEvent(raw: unknown): MatchEvent {
  if (typeof raw !== 'object' || raw === null) return fail('Bad event')
  const r = raw as Record<string, unknown>
  const id = (v: unknown): string => (typeof v === 'string' && v.length > 0 && v.length <= 40 ? v : fail('Bad id'))
  const runs = (v: unknown): number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 12 ? v : fail('Bad runs')
  const eid = id(r.eid)
  switch (r.type) {
    case 'start':
      return { eid, type: 'start', striker: id(r.striker), nonStriker: id(r.nonStriker), bowler: id(r.bowler) }
    case 'batter':
    case 'bowler':
    case 'retire':
      return { eid, type: r.type, id: id(r.id) }
    case 'swap':
    case 'endInnings':
    case 'abandon':
      return { eid, type: r.type }
    case 'ball': {
      const { delivery } = r
      if (delivery !== 'legal' && delivery !== 'wd' && delivery !== 'nb') return fail('Bad delivery')
      const ball: MatchEvent = {
        eid,
        type: 'ball',
        delivery,
        bat: runs(r.bat),
        wd: runs(r.wd),
        b: runs(r.b),
        lb: runs(r.lb),
      }
      if (r.wicket) {
        const w = r.wicket as Record<string, unknown>
        if (!WICKETS.includes(w.kind as WicketKind)) fail('Bad dismissal')
        ball.wicket = { kind: w.kind as WicketKind, out: id(w.out), ...(w.fielder ? { fielder: id(w.fielder) } : {}) }
      }
      return ball
    }
    default:
      return fail('Unknown event')
  }
}
