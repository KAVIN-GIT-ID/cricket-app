import { useState } from 'react'
import { type MatchState, availableBatters, currentInnings } from '../../../shared/scoring'
import type { EventBody, MatchInfo } from '../../../shared/types'
import { Button } from '../../components/Button'
import { ConfirmDialog, Dialog } from '../../components/Dialog'
import { nameIn } from '../live/names'
import { shareMatch } from '../matches/shareMatch'
import { PlayerPicker } from './PlayerPicker'
import type { AddEvent } from './useScorer'

export function ScoringTools({
  info,
  state,
  add,
  undo,
  canUndo,
  id,
}: {
  info: MatchInfo
  state: MatchState
  add: AddEvent
  undo: () => void
  canUndo: boolean
  id: string
}) {
  const [open, setOpen] = useState<null | 'menu' | 'retire' | 'end' | 'abandon'>(null)
  const [shared, setShared] = useState('')
  const i = currentInnings(state)
  const close = () => setOpen(null)
  const act = (e: EventBody) => {
    close()
    add(e)
  }
  return (
    <>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Button variant="outline" className="px-2" disabled={!canUndo} onClick={undo}>
          Undo
        </Button>
        <Button
          variant="outline"
          className="px-2"
          disabled={!i?.striker || !i.nonStriker}
          onClick={() => add({ type: 'swap' })}
        >
          Swap strike
        </Button>
        <Button
          variant="outline"
          className="px-2"
          onClick={() => {
            setShared('')
            setOpen('menu')
          }}
        >
          More
        </Button>
      </div>
      {open === 'menu' && (
        <Dialog title="More" onClose={close}>
          <div className="grid gap-3">
            <Button variant="outline" onClick={async () => setShared(await shareMatch(id, info))}>
              {shared || 'Share live link'}
            </Button>
            <Button
              variant="outline"
              disabled={!i || state.phase !== 'ball' || !availableBatters(info, i).length}
              onClick={() => setOpen('retire')}
            >
              Batter retired hurt
            </Button>
            <Button variant="outline" disabled={!i} onClick={() => setOpen('end')}>
              End innings early
            </Button>
            <Button variant="outline" disabled={state.phase === 'done'} onClick={() => setOpen('abandon')}>
              Abandon match
            </Button>
            <Button onClick={close}>Close</Button>
          </div>
        </Dialog>
      )}
      {open === 'retire' && i && (
        <Dialog key="retire" title="Who is retiring hurt?" onClose={close}>
          <PlayerPicker
            title="They can come back in later"
            options={[i.striker!, i.nonStriker!].map((b) => ({ id: b, name: nameIn(info, b) }))}
            onPick={(b) => act({ type: 'retire', id: b })}
          />
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
        </Dialog>
      )}
      {open === 'end' && (
        <ConfirmDialog
          title="End this innings now?"
          confirm="End innings"
          cancel="Keep playing"
          onClose={close}
          onConfirm={() => act({ type: 'endInnings' })}
        >
          Use this for a declaration, or if no more batters are available. You can undo this.
        </ConfirmDialog>
      )}
      {open === 'abandon' && (
        <ConfirmDialog
          title="Abandon the match?"
          confirm="Abandon match"
          cancel="Keep playing"
          onClose={close}
          onConfirm={() => act({ type: 'abandon' })}
        >
          The match will finish with no result. You can undo this.
        </ConfirmDialog>
      )}
    </>
  )
}
