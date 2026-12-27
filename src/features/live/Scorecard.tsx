import { type Innings, battingSide, oversText, plural, runRate, strikeRate } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { StatsTable } from '../../components/StatsTable'
import { howOut, nameIn } from './names'

export function Scorecard({ info, innings: i }: { info: MatchInfo; innings: Innings }) {
  const { wd, nb, b, lb } = i.extras
  const waiting = battingSide(info, i).players.filter((p) => !i.batters.some((x) => x.id === p.id))
  const atCrease = (id: string) => !i.closed && (id === i.striker || id === i.nonStriker)
  return (
    <>
      <StatsTable
        title="Batters"
        rows={i.batters}
        marked={(x) => atCrease(x.id)}
        name={(x) => (
          <>
            {nameIn(info, x.id)}
            {x.status === 'in' && ' *'}
            <span
              className={`mt-0.5 block text-sm font-normal ${x.status === 'in' ? 'text-ink uppercase' : 'text-soft'}`}
            >
              {howOut(info, x)}
            </span>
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
      <p className="px-4 py-3">
        <span className="mr-2 text-soft">Extras</span>
        <b className="font-semibold">
          {wd + nb + b + lb} (b {b}, lb {lb}, w {wd}, nb {nb})
        </b>
      </p>
      <p className="flex flex-wrap justify-between gap-x-4 bg-total px-4 py-3">
        <span className="text-soft">Total</span>
        <b className="font-semibold tabular-nums">
          {i.runs} ({plural(i.wickets, 'wkt')}, {oversText(i.legal)} Ov){' '}
          <span className="ml-2">CRR {runRate(i.runs, i.legal)}</span>
        </b>
      </p>
      {waiting.length > 0 && (
        <p className="px-4 py-3">
          <span className="block text-sm text-soft">{i.closed ? 'Did not bat' : 'Yet to bat'}</span>
          {waiting.map((p) => p.name).join(', ')}
        </p>
      )}
      <StatsTable
        title="Bowlers"
        rows={i.bowlers}
        marked={(w) => !i.closed && w.id === i.bowler}
        name={(w) => nameIn(info, w.id)}
        columns={[
          { short: 'O', full: 'Overs', value: (w) => oversText(w.balls) },
          { short: 'M', full: 'Maidens', value: (w) => w.maidens },
          { short: 'R', full: 'Runs', value: (w) => w.runs },
          { short: 'W', full: 'Wickets', value: (w) => w.wickets, strong: true },
          { short: 'Econ', full: 'Economy', value: (w) => runRate(w.runs, w.balls) },
        ]}
      />
      {i.falls.length > 0 && (
        <p className="px-4 py-3">
          <span className="block text-sm text-soft">Fall of wickets</span>
          {i.falls.map((f) => `${f.runs}/${f.wicket} (${nameIn(info, f.id)}, ${oversText(f.legal)})`).join(', ')}
        </p>
      )}
    </>
  )
}
