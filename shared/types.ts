import type { StatsSnapshot } from './stats'

/** What another app knows about a player. Career figures cover every team they have played for. */
export type PlayerProfile = {
  jersey: string
  role: string
  bats: string
  bowls: string
  career: Career | null
}
export type Career = {
  asOf: string
  awards: number
  formats: CareerFormat[]
  years: CareerYear[]
  bestBatting: { team: string; runs: number; strikeRate: number }[]
  bestBowling: { team: string; wickets: number; economy: number }[]
  teams: string[]
  tournaments: string[]
}
export type CareerFormat = {
  name: string
  matches: number
  innings: number
  runs: number
  average: number | null
  strikeRate: number | null
  high: string
  bowlInnings: number
  wickets: number
  bowlAverage: number | null
  economy: number | null
  best: string
  catches: number
}
export type CareerYear = {
  year: string
  runs: number
  average: number | null
  high: string
  wickets: number
  bowlAverage: number | null
  best: string
}

export type Player = { id: string; name: string }
export type Side = { id: string; name: string; players: Player[] }

export type MatchSetup = {
  overs: number
  freeHit: boolean
  /** Index into `sides` of the team batting first. */
  battingFirst: 0 | 1
  tossWonBy?: 0 | 1
  sides: [Side, Side]
}

export const WICKETS = ['bowled', 'caught', 'lbw', 'runout', 'stumped', 'hitwicket', 'obstructing'] as const
export type WicketKind = (typeof WICKETS)[number]

export type Wicket = { kind: WicketKind; out: string; fielder?: string }

export type Ball = {
  type: 'ball'
  delivery: 'legal' | 'wd' | 'nb'
  /** Runs off the bat. */
  bat: number
  /** Runs taken on a wide, on top of the one-run penalty. */
  wd: number
  b: number
  lb: number
  wicket?: Wicket
}

export type EventBody =
  | { type: 'start'; striker: string; nonStriker: string; bowler: string }
  | Ball
  | { type: 'batter'; id: string }
  | { type: 'bowler'; id: string }
  | { type: 'swap' }
  | { type: 'retire'; id: string }
  | { type: 'endInnings' }
  | { type: 'abandon' }

/** `eid` is made on the scorer's device, so retries can be recognised. */
export type MatchEvent = EventBody & { eid: string }

export type Head = { count: number; last: string | null }

export type MatchInfo = MatchSetup & { id: string; createdAt: number }

export type MatchSummary = {
  status: 'upcoming' | 'live' | 'done'
  /** Score per side, in `sides` order. Empty when that side has not batted. */
  scores: [string, string]
  text: string
}

/** A finished match copied from another app. Only the result is known, not each ball. */
export type PastMatch = {
  playedOn: string
  stage: string
  format: string
  ground: string
  tournament: string
  finished: boolean
  sides: [{ name: string; score: string }, { name: string; score: string }]
  result: string
  /** Only needed when the result does not make it clear. */
  battedFirst?: boolean
  /** The match's id in the other app, for asking it for more later. */
  sourceId?: string
  /** Local start time, such as 09:21. */
  time?: string
}

export type ImportFile = {
  source: string
  team: { name: string; players: { name: string; profile?: PlayerProfile }[] }
  matches: PastMatch[]
  stats?: StatsSnapshot
}

export type SyncRequest = {
  /** What the device believes the server holds. */
  expected: Head
  /** Keep this many server events, then append `events`. */
  from: number
  events: MatchEvent[]
}

export type LiveMessage =
  | { type: 'sync'; from: number; prev: string | null; events: MatchEvent[] }
  | ({ type: 'head' } & Head)
  | { type: 'deleted' }
