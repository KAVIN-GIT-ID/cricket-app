import type { ReactNode } from 'react'
import { type MatchState, summarise } from '../../../shared/scoring'
import type { MatchInfo } from '../../../shared/types'

/** The result, or what is needed to win. */
export const StatusLine = ({ info, state, aside }: { info: MatchInfo; state: MatchState; aside?: ReactNode }) => (
  <div className="border-b border-line bg-total">
    <div className="mx-auto flex max-w-2xl justify-between gap-3 px-4 py-2.5">
      <p aria-live="polite" className="font-semibold text-name">
        {summarise(info, state).text}
      </p>
      {aside}
    </div>
  </div>
)
