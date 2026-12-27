/** Thrown for bad requests; the message is shown to the user. */
export class BadInput extends Error {}
export const bad = (message: string): never => {
  throw new BadInput(message)
}
export const text = (v: unknown, what: string, max = 40): string => {
  const s = typeof v === 'string' ? v.trim() : ''
  return s && s.length <= max ? s : bad(`${what} must be 1 to ${max} characters`)
}
