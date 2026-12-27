import type { MatchState } from './scoring'
import type { MatchSetup, PastMatch, PlayerProfile } from './types'

/** Plain counts only. Averages and rates are worked out when shown, so counts from different matches can be added. */
export type Totals = {
  matches: number
  inns: number
  outs: number
  runs: number
  balls: number
  fours: number
  sixes: number
  thirties: number
  fifties: number
  hundreds: number
  ducks: number
  high: number
  highNotOut: boolean
  bowlInns: number
  wickets: number
  bowled: number
  conceded: number
  dots: number
  maidens: number
  threes: number
  fives: number
  bestWickets: number
  bestRuns: number
  catches: number
  stumpings: number
  runouts: number
  /** Batting share of the MVP score. */
  batPoints: number
}

export type Form = { bat: string[]; bowl: string[] }
export type PlayerRecord = { totals: Totals; form: Form }
export type Partnership = { names: [string, string]; runs: [number, number]; total: number; balls: number }
export type Toss = { matches: number; won: number; batFirst: number; bowlFirst: number }

/** Statistics copied from another app on one day. Players are keyed by name in the file and by id once stored. */
export type StatsSnapshot = {
  asOf: string
  players: Record<string, PlayerRecord>
  partnerships: Partnership[]
  toss: Toss
}

/** Saved with a match when it finishes, so the dashboard never has to read every ball. */
export type MatchStats = {
  players: [Record<string, PlayerRecord>, Record<string, PlayerRecord>]
  scores: ({ runs: number; wickets: number } | null)[]
  winner: 0 | 1 | 'tied' | null
  battedFirst: 0 | 1
  tossWonBy: 0 | 1 | null
}

export type PlayedMatch = {
  id: string
  playedOn: string
  /** Which side is our team. */
  us: 0 | 1
  opponent: string
  result: string
  stats: Omit<MatchStats, 'players'> & { players: Record<string, PlayerRecord> }
}

export type DashboardData = {
  team: {
    id: string
    name: string
    players: { id: string; name: string; photo?: string | null; profile?: PlayerProfile | null }[]
  } | null
  snapshot: StatsSnapshot | null
  past: PastMatch[]
  played: PlayedMatch[]
}

const FORM_LENGTH = 5

export const emptyTotals = (): Totals => ({
  matches: 0,
  inns: 0,
  outs: 0,
  runs: 0,
  balls: 0,
  fours: 0,
  sixes: 0,
  thirties: 0,
  fifties: 0,
  hundreds: 0,
  ducks: 0,
  high: 0,
  highNotOut: false,
  bowlInns: 0,
  wickets: 0,
  bowled: 0,
  conceded: 0,
  dots: 0,
  maidens: 0,
  threes: 0,
  fives: 0,
  bestWickets: 0,
  bestRuns: 0,
  catches: 0,
  stumpings: 0,
  runouts: 0,
  batPoints: 0,
})

export function addTotals(a: Totals, b: Totals): Totals {
  const sum = { ...a }
  for (const key of Object.keys(a) as (keyof Totals)[]) if (key !== 'highNotOut') sum[key] = a[key] + b[key]
  const bHigher = b.high > a.high || (b.high === a.high && b.highNotOut)
  sum.high = bHigher ? b.high : a.high
  sum.highNotOut = bHigher ? b.highNotOut : a.highNotOut
  const bBetter =
    b.bowlInns > 0 &&
    (a.bowlInns === 0 || b.bestWickets > a.bestWickets || (b.bestWickets === a.bestWickets && b.bestRuns < a.bestRuns))
  sum.bestWickets = bBetter ? b.bestWickets : a.bestWickets
  sum.bestRuns = bBetter ? b.bestRuns : a.bestRuns
  return sum
}

export const fieldPoints = (t: Totals) => t.catches + t.stumpings + t.runouts
/** Two a wicket, one more for three in an innings and another for five. */
export const bowlPoints = (t: Totals) => t.wickets * 2 + t.threes + t.fives
export const mvpPoints = (t: Totals) => t.batPoints + bowlPoints(t) + fieldPoints(t)

/** Null when it cannot be worked out, for example an average with no dismissals. */
const ratio = (a: number, b: number) => (b ? a / b : null)
export const battingAverage = (t: Totals) => ratio(t.runs, t.outs)
export const battingStrikeRate = (t: Totals) => ratio(t.runs * 100, t.balls)
export const bowlingAverage = (t: Totals) => ratio(t.conceded, t.wickets)
export const bowlingStrikeRate = (t: Totals) => ratio(t.bowled, t.wickets)
export const economy = (t: Totals) => ratio(t.conceded * 6, t.bowled)

export function matchStats(setup: MatchSetup, state: MatchState): MatchStats {
  const players = setup.sides.map((side) =>
    Object.fromEntries(
      side.players.map((p): [string, PlayerRecord] => [
        p.id,
        { totals: { ...emptyTotals(), matches: 1 }, form: { bat: [], bowl: [] } },
      ]),
    ),
  ) as MatchStats['players']
  const scores: MatchStats['scores'] = [null, null]

  for (const i of state.innings) {
    const bat = players[i.batting]
    const field = players[i.batting === 0 ? 1 : 0]
    scores[i.batting] = { runs: i.runs, wickets: i.wickets }
    for (const b of i.batters) {
      const { totals: t, form } = bat[b.id]
      const out = b.status === 'out'
      Object.assign(t, {
        inns: 1,
        outs: out ? 1 : 0,
        runs: b.runs,
        balls: b.balls,
        fours: b.fours,
        sixes: b.sixes,
        thirties: b.runs >= 30 && b.runs < 50 ? 1 : 0,
        fifties: b.runs >= 50 && b.runs < 100 ? 1 : 0,
        hundreds: b.runs >= 100 ? 1 : 0,
        ducks: out && b.runs === 0 ? 1 : 0,
        high: b.runs,
        highNotOut: !out,
        batPoints: b.runs / 10 + (b.runs >= 50 ? 1 : 0),
      })
      form.bat.push(`${b.runs}${out ? '' : '*'}`)
      const fielder = b.dismissal?.fielder && field[b.dismissal.fielder]
      if (!fielder) continue
      if (b.dismissal!.kind === 'caught') fielder.totals.catches++
      if (b.dismissal!.kind === 'stumped') fielder.totals.stumpings++
      if (b.dismissal!.kind === 'runout') fielder.totals.runouts++
    }
    for (const w of i.bowlers) {
      const { totals: t, form } = field[w.id]
      Object.assign(t, {
        bowlInns: 1,
        wickets: w.wickets,
        bowled: w.balls,
        conceded: w.runs,
        dots: w.dots,
        maidens: w.maidens,
        threes: w.wickets >= 3 ? 1 : 0,
        fives: w.wickets >= 5 ? 1 : 0,
        bestWickets: w.wickets,
        bestRuns: w.runs,
      })
      form.bowl.push(`${w.wickets}-${w.runs}`)
    }
  }

  const [first, second] = state.innings
  const other = setup.battingFirst === 0 ? 1 : 0
  const decided = state.phase === 'done' && state.result !== 'No result' && first && second
  return {
    players,
    scores,
    battedFirst: setup.battingFirst,
    tossWonBy: setup.tossWonBy ?? null,
    winner: !decided
      ? null
      : first.runs === second.runs
        ? 'tied'
        : first.runs > second.runs
          ? setup.battingFirst
          : other,
  }
}

export type Outcome = 'won' | 'lost' | 'tied' | 'none'
export type Score = { runs: number; wickets: number }
export type Game = {
  key: string
  playedOn: string
  opponent: string
  us: Score | null
  them: Score | null
  outcome: Outcome
  /** Null when the result does not say. */
  battedFirst: boolean | null
  result: string
  /** Set for matches scored in this app, which have a full scorecard. */
  matchId?: string
  /** Set for older matches: what the other app showed. Overs are ours, then theirs. */
  past?: Pick<PastMatch, 'stage' | 'format' | 'ground' | 'tournament' | 'time'> & { overs: [string, string] }
}

const parseScore = (s: string): Score | null => {
  const m = /^(\d+)\/(\d+)/.exec(s)
  return m ? { runs: Number(m[1]), wickets: Number(m[2]) } : null
}

const parseOvers = (s: string) => /\((\d+(?:\.\d)?)\)/.exec(s)?.[1] ?? ''
/** "14.3" is fourteen overs and three balls, so 14.5 overs. */
export const oversOf = (text: string) => {
  const [overs, balls = 0] = text.split('.').map(Number)
  return overs + balls / 6
}

export function pastOutcome(m: PastMatch, teamName: string): Outcome {
  if (/tied/i.test(m.result)) return 'tied'
  if (!m.result.includes(' won ')) return 'none'
  return m.result.toLowerCase().startsWith(`${teamName.toLowerCase()} won `) ? 'won' : 'lost'
}

function pastGame(m: PastMatch, teamName: string, n: number): Game {
  const ours = m.sides[0].name.toLowerCase() === teamName.toLowerCase() ? 0 : 1
  const outcome = pastOutcome(m, teamName)
  // Winning by runs means the winner batted first; winning by wickets means they chased.
  const byRuns = / by \d+ runs?$/.test(m.result)
  const byWickets = / by \d+ wickets?$/.test(m.result)
  return {
    key: `past-${m.playedOn}-${n}`,
    playedOn: m.playedOn,
    opponent: m.sides[1 - ours].name,
    us: parseScore(m.sides[ours].score),
    them: parseScore(m.sides[1 - ours].score),
    outcome,
    battedFirst: m.battedFirst ?? (byRuns ? outcome === 'won' : byWickets ? outcome === 'lost' : null),
    result: m.result,
    past: {
      stage: m.stage,
      format: m.format,
      ground: m.ground,
      tournament: m.tournament,
      time: m.time,
      overs: [parseOvers(m.sides[ours].score), parseOvers(m.sides[1 - ours].score)],
    },
  }
}

function playedGame(m: PlayedMatch): Game {
  const { winner, scores, battedFirst } = m.stats
  return {
    key: m.id,
    matchId: m.id,
    playedOn: m.playedOn,
    opponent: m.opponent,
    us: scores[m.us],
    them: scores[1 - m.us],
    outcome: winner === null ? 'none' : winner === 'tied' ? 'tied' : winner === m.us ? 'won' : 'lost',
    battedFirst: battedFirst === m.us,
    result: m.result,
  }
}

export type Tally = { played: number; won: number; lost: number; tied: number }
const tally = (games: Game[]): Tally => {
  const count = (o: Outcome) => games.filter((g) => g.outcome === o).length
  const [won, lost, tied] = [count('won'), count('lost'), count('tied')]
  return { played: won + lost + tied, won, lost, tied }
}
export const winRate = (t: Tally) => (t.played ? (t.won / t.played) * 100 : null)

const byGroup = (games: Game[], key: (g: Game) => string) => {
  const groups = new Map<string, Game[]>()
  for (const g of games) groups.set(key(g), [...(groups.get(key(g)) ?? []), g])
  return [...groups.values()]
}

const range = (values: (number | undefined)[]) => {
  const known = values.filter((v) => v !== undefined)
  return known.length ? { high: Math.max(...known), low: Math.min(...known) } : null
}

export type PlayerStats = {
  id: string
  name: string
  photo: string | null
  profile: PlayerProfile | null
  totals: Totals
  form: Form
}

export function buildDashboard({ team, snapshot, past, played }: DashboardData) {
  const recent = played.toSorted((a, b) => b.playedOn.localeCompare(a.playedOn))
  const games = [...recent.map(playedGame), ...past.map((m, n) => pastGame(m, team?.name ?? '', n))].toSorted((a, b) =>
    b.playedOn.localeCompare(a.playedOn),
  )
  const decided = games.filter((g) => g.outcome !== 'none')

  const players: PlayerStats[] = (team?.players ?? []).map(({ id, name, photo, profile }) => {
    const old = snapshot?.players[id]
    const mine = recent.flatMap((m) => m.stats.players[id] ?? [])
    const form = (k: keyof Form) => [...mine.flatMap((r) => r.form[k]), ...(old?.form[k] ?? [])].slice(0, FORM_LENGTH)
    return {
      id,
      name,
      photo: photo ?? null,
      profile: profile ?? null,
      totals: mine.reduce((sum, r) => addTotals(sum, r.totals), old?.totals ?? emptyTotals()),
      form: { bat: form('bat'), bowl: form('bowl') },
    }
  })

  const toss = { ...(snapshot?.toss ?? { matches: 0, won: 0, batFirst: 0, bowlFirst: 0 }) }
  for (const m of recent) {
    if (m.stats.tossWonBy === null) continue
    toss.matches++
    if (m.stats.tossWonBy !== m.us) continue
    toss.won++
    if (m.stats.battedFirst === m.us) toss.batFirst++
    else toss.bowlFirst++
  }

  return {
    games,
    overall: tally(decided),
    battingFirst: tally(decided.filter((g) => g.battedFirst === true)),
    chasing: tally(decided.filter((g) => g.battedFirst === false)),
    scored: range(decided.map((g) => g.us?.runs)),
    conceded: range(decided.map((g) => g.them?.runs)),
    toss,
    players,
    partnerships: snapshot?.partnerships ?? [],
    opponents: byGroup(decided, (g) => g.opponent.toLowerCase())
      .map((g) => ({ name: g[0].opponent, last: g[0], ...tally(g) }))
      .toSorted((a, b) => b.played - a.played || b.won - a.won || a.name.localeCompare(b.name)),
    /** Oldest first, including months without a match, so gaps show as gaps. */
    months: monthsBetween(decided.at(-1)?.playedOn, decided[0]?.playedOn).map((month) => ({
      month,
      ...tally(decided.filter((g) => g.playedOn.startsWith(month))),
    })),
  }
}

export const RATING_MATCHES = 5
/** MVP points per match, out of 100, where 100 is the best in the team. Null until there are enough matches to be fair. */
export function powerRating(player: PlayerStats, players: PlayerStats[]): number | null {
  const perMatch = (p: PlayerStats) => (p.totals.matches >= RATING_MATCHES ? mvpPoints(p.totals) / p.totals.matches : 0)
  const best = Math.max(...players.map(perMatch))
  return player.totals.matches >= RATING_MATCHES && best > 0 ? Math.round((perMatch(player) / best) * 100) : null
}
export type Dashboard = ReturnType<typeof buildDashboard>

function monthsBetween(from?: string, to?: string): string[] {
  if (!from || !to) return []
  const list: string[] = []
  let [y, m] = from.split('-').map(Number)
  for (; ; m === 12 ? (y++, (m = 1)) : m++) {
    const month = `${y}-${String(m).padStart(2, '0')}`
    list.push(month)
    if (month >= to.slice(0, 7)) return list
  }
}
