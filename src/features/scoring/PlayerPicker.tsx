import { ChoiceField } from '../../components/fields'

export const toOptions = (players: { id: string; name: string; note?: string }[]) =>
  players.map((p) => ({ value: p.id, label: p.name, note: p.note }))

export function PlayerPicker({
  title,
  options,
  onPick,
}: {
  title: string
  options: { id: string; name: string; note?: string }[]
  onPick: (id: string) => void
}) {
  return <ChoiceField label={title} value={null} onChange={onPick} options={toOptions(options)} />
}
