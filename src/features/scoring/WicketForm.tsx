import { useState } from 'react'
import { type Innings, allowedWickets, bowlingSide } from '../../../shared/scoring'
import type { MatchInfo, WicketKind } from '../../../shared/types'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { ChoiceField, SelectField } from '../../components/fields'
import { nameIn } from '../live/names'
import { EXTRAS, type Extra, makeBall } from './extras'
import type { AddEvent } from './useScorer'

const KINDS: Record<WicketKind, string> = {
  bowled: 'Bowled',
  caught: 'Caught',
  lbw: 'LBW',
  runout: 'Run out',
  stumped: 'Stumped',
  hitwicket: 'Hit wicket',
  obstructing: 'Obstructing the field',
}

export function WicketForm({
  info,
  innings,
  on,
  add,
  onClose,
}: {
  info: MatchInfo
  innings: Innings
  on: Set<Extra>
  add: AddEvent
  onClose: () => void
}) {
  const delivery = makeBall(on, 0).delivery
  const byes = on.has('b') || on.has('lb')
  const kinds = allowedWickets(delivery, innings.freeHit)
  const [kind, setKind] = useState<WicketKind | null>(null)
  const [out, setOut] = useState(innings.striker!)
  const [runs, setRuns] = useState<'0' | '1' | '2' | '3'>('0')
  const [fielder, setFielder] = useState<string>('')
  const eitherEnd = kind === 'runout' || kind === 'obstructing'
  const hasFielder = kind === 'caught' || kind === 'runout' || kind === 'stumped'
  const label = [...EXTRAS]
    .filter(([x]) => on.has(x))
    .map(([, l]) => l)
    .join(' + ')
  const confirm = () => {
    // Close first: the pad is rebuilt once the ball is added.
    onClose()
    add({
      ...makeBall(eitherEnd || !byes ? on : new Set([...on].filter((x) => x === 'nb')), eitherEnd ? Number(runs) : 0),
      wicket: { kind: kind!, out: eitherEnd ? out : innings.striker!, ...(hasFielder && fielder ? { fielder } : {}) },
    })
  }
  return (
    <Dialog title={label ? `Out on a ${label.toLowerCase()}` : 'How out?'} onClose={onClose}>
      {(delivery === 'nb' || innings.freeHit) && (
        <p className="mb-3 text-soft">{delivery === 'nb' ? 'No-ball' : 'Free hit'}: only these dismissals count.</p>
      )}
      <ChoiceField
        label="Dismissal"
        value={kind}
        onChange={(k) => {
          setKind(k)
          setFielder('')
        }}
        options={kinds.map((k) => ({ value: k, label: KINDS[k] }))}
      />
      {eitherEnd && (
        <>
          <ChoiceField
            label="Who is out?"
            value={out}
            onChange={setOut}
            options={[innings.striker!, innings.nonStriker!].map((b) => ({ value: b, label: nameIn(info, b) }))}
          />
          <ChoiceField
            label="Runs completed before the wicket"
            value={runs}
            onChange={setRuns}
            options={(['0', '1', '2', '3'] as const).map((r) => ({ value: r, label: r }))}
          />
        </>
      )}
      {hasFielder && (
        <SelectField
          label={`${kind === 'stumped' ? 'Wicketkeeper' : 'Fielder'} (optional)`}
          className="mb-5"
          value={fielder}
          onChange={(e) => setFielder(e.target.value)}
        >
          <option value="">Not recorded</option>
          {bowlingSide(info, innings).players.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </SelectField>
      )}
      {eitherEnd && (
        <p className="mb-5 text-sm text-soft">
          If the batters crossed and the wrong one is on strike, use Swap strike once the new batter is in.
        </p>
      )}
      <div className="flex gap-3">
        <Button variant="danger" className="flex-1" disabled={!kind} onClick={confirm}>
          Record wicket
        </Button>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Dialog>
  )
}
