import type { Career, PlayerProfile } from '../../shared/types'
import { bad, text } from './input'

type Raw = Record<string, unknown>
const maybe = (v: unknown, what: string, max = 40) => (v === '' || v == null ? '' : text(v, what, max))
const number = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e6 ? v : bad('A player profile has a bad number')
const rate = (v: unknown) => (v == null ? null : number(v))
const rows = <T>(v: unknown, max: number, read: (r: Raw) => T): T[] =>
  Array.isArray(v) ? v.slice(0, max).map((r) => read((r ?? {}) as Raw)) : []
const names = (v: unknown) => (Array.isArray(v) ? v.slice(0, 30).map((x) => text(x, 'Name', 80)) : [])

const parseCareer = (r: Raw): Career => ({
  asOf: text(r.asOf, 'Date', 10),
  awards: number(r.awards),
  formats: rows(r.formats, 8, (f) => ({
    name: text(f.name, 'Format', 20),
    matches: number(f.matches),
    innings: number(f.innings),
    runs: number(f.runs),
    average: rate(f.average),
    strikeRate: rate(f.strikeRate),
    high: maybe(f.high, 'High score', 8),
    bowlInnings: number(f.bowlInnings),
    wickets: number(f.wickets),
    bowlAverage: rate(f.bowlAverage),
    economy: rate(f.economy),
    best: maybe(f.best, 'Best bowling', 8),
    catches: number(f.catches),
  })),
  years: rows(r.years, 10, (y) => ({
    year: text(y.year, 'Year', 4),
    runs: number(y.runs),
    average: rate(y.average),
    high: maybe(y.high, 'High score', 8),
    wickets: number(y.wickets),
    bowlAverage: rate(y.bowlAverage),
    best: maybe(y.best, 'Best bowling', 8),
  })),
  bestBatting: rows(r.bestBatting, 5, (b) => ({
    team: text(b.team, 'Team name', 60),
    runs: number(b.runs),
    strikeRate: number(b.strikeRate),
  })),
  bestBowling: rows(r.bestBowling, 5, (b) => ({
    team: text(b.team, 'Team name', 60),
    wickets: number(b.wickets),
    economy: number(b.economy),
  })),
  teams: names(r.teams),
  tournaments: names(r.tournaments),
})

/** Keeps only known fields, each checked, because the file comes from someone's device. */
export function parseProfile(raw: unknown): PlayerProfile {
  const r = raw as Raw
  return {
    jersey: maybe(r.jersey, 'Jersey number', 4),
    role: maybe(r.role, 'Role'),
    bats: maybe(r.bats, 'Batting style'),
    bowls: maybe(r.bowls, 'Bowling style'),
    career: r.career ? parseCareer(r.career as Raw) : null,
  }
}
