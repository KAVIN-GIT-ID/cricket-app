import { type FormEvent, useState } from 'react'
import { Button } from '../../components/Button'
import { TextField } from '../../components/fields'

export function CodeForm({ busy, onSubmit }: { busy: boolean; onSubmit: (code: string) => void }) {
  const [code, setCode] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit(code)
  }
  return (
    <form onSubmit={submit}>
      <TextField
        label="Team code"
        className="mb-3 [&_input]:text-ink"
        required
        maxLength={40}
        autoComplete="current-password"
        autoCapitalize="none"
        spellCheck={false}
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <Button type="submit" variant="lamp" block disabled={busy}>
        {busy ? 'Checking…' : 'Open team page'}
      </Button>
    </form>
  )
}
