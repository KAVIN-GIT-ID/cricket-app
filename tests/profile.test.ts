import { expect, test } from 'vitest'
import { styleText } from '../src/features/players/CareerSection'
import { parseProfile } from '../worker/lib/profile'

const career = {
  asOf: '2026-01-31',
  awards: 2,
  formats: [
    {
      name: 'T20',
      matches: 3,
      innings: 2,
      runs: 40,
      average: 20,
      strikeRate: 110,
      high: '30*',
      bowlInnings: 0,
      wickets: 0,
      catches: 1,
    },
  ],
  teams: ['Lions'],
  tournaments: [],
}

test('a profile keeps known fields only and fills gaps', () => {
  const p = parseProfile({ jersey: '7', role: 'All Rounder', bats: 'Right Hand Bat', email: 'x', career })
  expect(p).not.toHaveProperty('email')
  expect(p.career!.formats[0]).toMatchObject({ runs: 40, economy: null, best: '' })
  expect(p.career!.years).toEqual([])
  expect(styleText(p)).toBe('All rounder, right hand bat')
  expect(styleText(null)).toBe('')
})

test('a profile with a bad number or an overlong label is refused', () => {
  expect(() => parseProfile({ career: { ...career, awards: -1 } })).toThrow()
  expect(() => parseProfile({ jersey: '12345' })).toThrow()
})
