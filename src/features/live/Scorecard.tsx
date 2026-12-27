import {
  type Innings,
  battingSide,
  bowlingSide,
  oversText,
  runRate,
  scoreText,
  strikeRate,
} from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { StatsTable } from '../../components/StatsTable'
import { howOut, nameIn } from './names'

export function Scorecard({ info, innings: i }: { info: MatchInfo; innings: Innings }) {
  const { wd, nb, b, lb } = i.extras
  const waiting = battingSide(info, i).players.filter((p) => !i.batters.some((x) => x.id === p.id))
  return (
    <>
      <StatsTable
        title="Batting"
        rows={i.batters}
        name={(x) => (
          <>
            {nameIn(info, x.id)}
            <span className="block text-sm font-normal text-soft">{howOut(info, x)}</span>
          </>
        )}
        columns={[
          { short: 'R', full: 'Runs', value: (x) => x.runs, strong: true },
          { short: 'B', full: 'Balls', value: (x) => x.balls },
          { short: '4s', full: 'Fours', value: (x) => x.fours },
          { short: '6s', full: 'Sixes', value: (x) => x.sixes },
          { short: 'SR', full: 'Strike rate', value: (x) => strikeRate(x.runs, x.balls) },
        ]}
      />
      <p className="flex justify-between border-b border-line py-2">
        <span>
          Extras{' '}
          <span className="text-sm text-soft">
            wd {wd}, nb {nb}, b {b}, lb {lb}
          </span>
        </span>
        <b>{wd + nb + b + lb}</b>
      </p>
      <p className="flex justify-between py-2 text-lg font-semibold">
        <span>Total</span>
        <span>{scoreText(i)}</span>
      </p>
      <p className="text-sm text-soft">Run rate {runRate(i.runs, i.legal)}</p>
      {waiting.length > 0 && (
        <p className="mt-2 text-sm text-soft">
          {i.closed ? 'Did not bat' : 'Yet to bat'}: {waiting.map((p) => p.name).join(', ')}
        </p>
      )}
      <div className="mt-7">
        <StatsTable
          title={`Bowling, ${bowlingSide(info, i).name}`}
          rows={i.bowlers}
          name={(w) => nameIn(info, w.id)}
          columns={[
            { short: 'O', full: 'Overs', value: (w) => oversText(w.balls) },
            { short: 'M', full: 'Maidens', value: (w) => w.maidens },
            { short: 'R', full: 'Runs', value: (w) => w.runs },
            { short: 'W', full: 'Wickets', value: (w) => w.wickets, strong: true },
            { short: 'Econ', full: 'Economy', value: (w) => runRate(w.runs, w.balls) },
          ]}
        />
      </div>
      {i.falls.length > 0 && (
        <>
          <h3 className="mt-7 mb-1 text-sm text-soft">Fall of wickets</h3>
          <p>{i.falls.map((f) => `${f.runs}/${f.wicket} (${nameIn(info, f.id)}, ${oversText(f.legal)})`).join(', ')}</p>
        </>
      )}
    </>
  )
}
