import { CheckField, SelectField } from '../../components/fields'
import type { Team } from '../../services/http'

type Props = {
  label: string
  teams: Team[] | undefined
  teamId: string
  takenId: string
  /** Players left out of this match. */
  resting: Set<string>
  onTeam: (id: string) => void
  onToggle: (playerId: string) => void
}

export function SidePicker({ label, teams, teamId, takenId, resting, onTeam, onToggle }: Props) {
  const team = teams?.find((t) => t.id === teamId)
  return (
    <div className="mb-5">
      <SelectField label={label} required value={teamId} onChange={(e) => onTeam(e.target.value)}>
        <option value="">{teams ? 'Choose a team' : 'Loading…'}</option>
        {teams?.map((t) => (
          <option key={t.id} value={t.id} disabled={t.id === takenId}>
            {t.name}
          </option>
        ))}
      </SelectField>
      {team && (
        <details className="mt-1">
          <summary className="min-h-11 content-center text-soft">
            {team.players.filter((p) => !resting.has(p.id)).length} playing. Tap to change
          </summary>
          <div className="grid grid-cols-2 gap-x-3 rounded-lg border border-line bg-white p-3">
            {team.players.map((p) => (
              <CheckField key={p.id} label={p.name} checked={!resting.has(p.id)} onChange={() => onToggle(p.id)} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
