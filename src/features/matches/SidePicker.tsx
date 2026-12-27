import { CheckField, SelectField } from '../../components/fields'
import type { Team } from '../../services/http'

type Props = {
  label: string
  teams: Team[] | undefined
  team: Team | undefined
  takenId: string | undefined
  playing: string[]
  onTeam: (id: string) => void
  onPlaying: (ids: string[]) => void
}

export function SidePicker({ label, teams, team, takenId, playing, onTeam, onPlaying }: Props) {
  const toggle = (id: string) => onPlaying(playing.includes(id) ? playing.filter((p) => p !== id) : [...playing, id])
  return (
    <div className="mb-5">
      <SelectField label={label} required value={team?.id ?? ''} onChange={(e) => onTeam(e.target.value)}>
        <option value="">{teams ? 'Choose a team' : 'Loading…'}</option>
        {teams?.map((t) => (
          <option key={t.id} value={t.id} disabled={t.id === takenId}>
            {t.name}
          </option>
        ))}
      </SelectField>
      {team && (
        // A squad bigger than eleven opens by itself, because someone has to be left out.
        <details key={team.id} className="mt-1" open={team.players.length > 11}>
          <summary className="min-h-11 content-center text-soft">
            <b className="text-ink">{playing.length} playing</b> of {team.players.length}. Tick today's players
          </summary>
          <div className="grid grid-cols-2 gap-x-3 rounded-lg border border-line bg-white p-3 xl:grid-cols-3">
            {team.players.map((p) => (
              <CheckField key={p.id} label={p.name} checked={playing.includes(p.id)} onChange={() => toggle(p.id)} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
