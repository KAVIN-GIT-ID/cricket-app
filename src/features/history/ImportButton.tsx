import { type ChangeEvent, useRef, useState } from 'react'
import { plural } from '../../../shared/scoring'
import type { ImportFile } from '../../../shared/types'
import { Button } from '../../components/Button'
import { ErrorText } from '../../components/feedback'
import { errorMessage } from '../../services/baseApi'
import { useImportHistoryMutation } from '../dashboard/dashboardApi'

export function ImportButton() {
  const input = useRef<HTMLInputElement>(null)
  const [send, { data, error, isLoading }] = useImportHistoryMutation()
  const [unreadable, setUnreadable] = useState(false)

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // Cleared so the same file can be chosen again.
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as ImportFile
      setUnreadable(false)
      await send(parsed)
    } catch {
      setUnreadable(true)
    }
  }
  return (
    <div className="mb-6 sm:max-w-md">
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-label="Import file"
        onChange={pick}
      />
      <Button variant="outline" block disabled={isLoading} onClick={() => input.current?.click()}>
        {isLoading ? 'Importing…' : 'Import team and results'}
      </Button>
      <ErrorText>
        {unreadable ? 'This file could not be read. Choose a .json import file.' : errorMessage(error)}
      </ErrorText>
      {data && !error && !unreadable && (
        <p role="status" className="mt-3">
          Imported {data.matches} {data.matches === 1 ? 'match' : 'matches'} and {plural(data.players, 'new player')}.
        </p>
      )}
    </div>
  )
}
