import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, ButtonLink } from '../../components/Button'
import { ErrorText } from '../../components/feedback'
import { CheckField, ChoiceField, TextField } from '../../components/fields'
import { PageLayout } from '../../components/PageLayout'
import { errorMessage } from '../../services/baseApi'
import { useTeamsQuery } from '../teams/teamsApi'
import { useCreateMatchMutation } from './matchesApi'
import { SidePicker } from './SidePicker'

export function NewMatchPage() {
  const navigate = useNavigate()
  const { data: teams, error } = useTeamsQuery()
  const [create, creating] = useCreateMatchMutation()
  const [chosen, setChosen] = useState<[string | null, string | null]>([null, null])
  const [resting, setResting] = useState<Set<string>>(new Set())
  const [overs, setOvers] = useState('20')
  const [toss, setToss] = useState<'0' | '1' | null>(null)
  const [choice, setChoice] = useState<'bat' | 'bowl' | null>(null)
  const [freeHit, setFreeHit] = useState(true)

  // With exactly two teams there is only one possible match, so fill it in.
  const picked = chosen.map((id, n) => id ?? (teams?.length === 2 ? teams[n].id : '')) as [string, string]
  const [a, b] = picked.map((id) => teams?.find((t) => t.id === id))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!a || !b || !toss || !choice) return
    const winner = toss === '0' ? 0 : 1
    const { data } = await create({
      overs: Number(overs),
      freeHit,
      battingFirst: choice === 'bat' ? winner : winner === 0 ? 1 : 0,
      sides: [a, b].map((t) => ({
        teamId: t.id,
        players: t.players.filter((p) => !resting.has(p.id)).map((p) => p.id),
      })),
    })
    if (data) void navigate(`/m/${data.id}/score`, { replace: true })
  }
  const toggle = (id: string) => {
    const next = new Set(resting)
    if (!next.delete(id)) next.add(id)
    setResting(next)
  }

  if (teams && teams.length < 2)
    return (
      <PageLayout title="New match" back="/">
        <p className="mb-4">You need two teams to start a match. You have {teams.length || 'none'} so far.</p>
        <ButtonLink to="/teams">Add teams</ButtonLink>
      </PageLayout>
    )

  return (
    <PageLayout title="New match" back="/">
      <form onSubmit={submit}>
        {([0, 1] as const).map((n) => (
          <SidePicker
            key={n}
            label={n === 0 ? 'First team' : 'Second team'}
            teams={teams}
            teamId={picked[n]}
            takenId={picked[1 - n]}
            resting={resting}
            onToggle={toggle}
            onTeam={(id) => {
              setChosen(n === 0 ? [id, picked[1]] : [picked[0], id])
              setToss(null)
            }}
          />
        ))}
        <TextField
          label="Overs per side"
          className="mb-5 max-w-32"
          type="number"
          inputMode="numeric"
          min={1}
          max={50}
          required
          value={overs}
          onChange={(e) => setOvers(e.target.value)}
        />
        {a && b && (
          <>
            <ChoiceField
              label="Who won the toss?"
              value={toss}
              onChange={setToss}
              options={[
                { value: '0', label: a.name },
                { value: '1', label: b.name },
              ]}
            />
            <ChoiceField
              label="They chose to"
              value={choice}
              onChange={setChoice}
              options={[
                { value: 'bat', label: 'Bat first' },
                { value: 'bowl', label: 'Bowl first' },
              ]}
            />
          </>
        )}
        <CheckField
          label="Free hit after a no-ball"
          className="mb-5"
          checked={freeHit}
          onChange={(e) => setFreeHit(e.target.checked)}
        />
        <ErrorText>{errorMessage(error ?? creating.error)}</ErrorText>
        <Button type="submit" block disabled={!a || !b || !toss || !choice || creating.isLoading}>
          {creating.isLoading ? 'Creating…' : 'Start match'}
        </Button>
      </form>
    </PageLayout>
  )
}
