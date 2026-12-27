import { expect, it } from 'vitest'
import { readCredential } from '../src/features/auth/recentAccount'

const encode = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)))
const token = (payload: object) => `x.${encode(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_')}.x`

it('reads the name and email from a Google token, including Tamil names', () => {
  expect(readCredential(token({ name: 'கவின்', email: 'k@example.com' }))).toEqual({
    name: 'கவின்',
    email: 'k@example.com',
  })
  expect(readCredential(token({ email: 'k@example.com' }))?.name).toBe('k@example.com')
  expect(readCredential('nonsense')).toBeNull()
  expect(readCredential(token({ name: 'No email' }))).toBeNull()
})
