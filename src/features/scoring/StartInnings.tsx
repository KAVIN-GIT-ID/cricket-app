import { useState } from 'react'
import { type MatchState, sideForInnings } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'
import { Button } from '../../components/Button'
import { ChoiceField } from '../../components/fields'
import { toOptions } from './PlayerPicker'
import type { AddEvent } from './useScorer'

export function StartInnings({ info, state, add }: { info: MatchInfo; state: MatchState; add: AddEvent }) {
  const bat = sideForInnings(info, state.innings.length)
  const [striker, setStriker] = useState<string | null>(null)
  const [nonStriker, setNonStriker] = useState<string | null>(null)
  const [bowler, setBowler] = useState<string | null>(null)
  const batters = info.sides[bat].players
  return (
    <>
      <ChoiceField
        label="Facing the first ball"
        value={striker}
        onChange={(v) => {
          setStriker(v)
          if (v === nonStriker) setNonStriker(null)
        }}
        options={toOptions(batters)}
      />
      <ChoiceField
        label="At the other end"
        value={nonStriker}
        onChange={setNonStriker}
        options={toOptions(batters.filter((p) => p.id !== striker))}
      />
      <ChoiceField
        label="Opening bowler"
        value={bowler}
        onChange={setBowler}
        options={toOptions(info.sides[bat === 0 ? 1 : 0].players)}
      />
      <Button
        block
        disabled={!striker || !nonStriker || !bowler}
        onClick={() => add({ type: 'start', striker: striker!, nonStriker: nonStriker!, bowler: bowler! })}
      >
        Start innings
      </Button>
    </>
  )
}
