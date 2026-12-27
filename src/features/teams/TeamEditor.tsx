import { type FormEvent, useState } from 'react'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { ErrorText } from '../../components/feedback'
import { TextField } from '../../components/fields'
import { errorMessage } from '../../services/baseApi'
import type { Team } from '../../services/http'
import { useDeleteTeamMutation, useSaveTeamMutation } from './teamsApi'

const MAX_PLAYERS = 40
const row = (name = '', id?: string) => ({ key: id ?? crypto.randomUUID(), id, name })

export function TeamEditor({ team, onClose }: { team?: Team; onClose: () => void }) {
  const [name, setName] = useState(team?.name ?? '')
  const [rows, setRows] = useState(
    () => team?.players.map((p) => row(p.name, p.id)) ?? Array.from({ length: 11 }, () => row()),
  )
  const [confirming, setConfirming] = useState(false)
  const [save, saving] = useSaveTeamMutation()
  const [remove, removing] = useDeleteTeamMutation()
  const busy = saving.isLoading || removing.isLoading

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const players = rows.filter((r) => r.name.trim()).map(({ id, name }) => ({ id, name }))
    if (!(await save({ id: team?.id, name, players })).error) onClose()
  }
  const removeTeam = async () => {
    if (!confirming) return setConfirming(true)
    if (!(await remove(team!.id)).error) onClose()
  }

  return (
    <Dialog title={team ? 'Edit team' : 'Add a team'} onClose={onClose}>
      <form onSubmit={submit}>
        <TextField
          label="Team name"
          className="mb-5"
          required
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-semibold">Players</span>
          {rows.some((r) => !r.name.trim()) && (
            <button
              type="button"
              className="min-h-11 px-1 font-semibold underline"
              onClick={() => setRows(rows.map((r, i) => (r.name.trim() ? r : { ...r, name: `Player ${i + 1}` })))}
            >
              Fill blanks with Player 1, 2…
            </button>
          )}
        </div>
        <ol className="grid gap-2 sm:grid-cols-2">
          {rows.map((r, i) => (
            <li key={r.key}>
              <TextField
                hideLabel
                label={`Player ${i + 1}`}
                placeholder={`Player ${i + 1}`}
                maxLength={40}
                value={r.name}
                onChange={(e) => setRows(rows.map((x) => (x.key === r.key ? { ...x, name: e.target.value } : x)))}
              />
            </li>
          ))}
        </ol>
        {rows.length < MAX_PLAYERS && (
          <Button variant="outline" className="mt-2 w-full" onClick={() => setRows([...rows, row()])}>
            Add another player
          </Button>
        )}
        <p className="mt-3 text-sm text-soft">Blank rows are ignored. Clear a name to remove that player.</p>
        <ErrorText>{errorMessage(saving.error ?? removing.error)}</ErrorText>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>
            {saving.isLoading ? 'Saving…' : 'Save team'}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {team && (
            <Button variant="ghost" className="ml-auto text-ball" disabled={busy} onClick={removeTeam}>
              {confirming ? 'Tap again to delete' : 'Delete team'}
            </Button>
          )}
        </div>
      </form>
    </Dialog>
  )
}
