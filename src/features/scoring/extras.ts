import type { Ball } from '../../../shared/types'

export type Extra = 'wd' | 'nb' | 'b' | 'lb'
export const EXTRAS: [Extra, string][] = [
  ['wd', 'Wide'],
  ['nb', 'No-ball'],
  ['b', 'Bye'],
  ['lb', 'Leg bye'],
]

/** Puts the runs in the right column for the extras that are switched on. */
export function makeBall(on: Set<Extra>, runs: number): Ball {
  const ball: Ball = {
    type: 'ball',
    delivery: on.has('wd') ? 'wd' : on.has('nb') ? 'nb' : 'legal',
    bat: 0,
    wd: 0,
    b: 0,
    lb: 0,
  }
  ball[on.has('wd') ? 'wd' : on.has('b') ? 'b' : on.has('lb') ? 'lb' : 'bat'] = runs
  return ball
}
