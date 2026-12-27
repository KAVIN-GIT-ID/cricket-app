/** The last Google account used on this device, so signing in again is quicker. It never leaves the device. */
export type RecentAccount = { name: string; email: string }

const KEY = 'recentAccount'

export function loadRecentAccount(): RecentAccount | null {
  try {
    const { name, email } = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {}
    return typeof name === 'string' && typeof email === 'string' && email ? { name, email } : null
  } catch {
    return null
  }
}

export const forgetRecentAccount = () => localStorage.removeItem(KEY)

/** Reads the name and email inside Google's token. Only for display: the server does the real check. */
export function readCredential(credential: string): RecentAccount | null {
  try {
    const part = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0))
    const { name, email } = JSON.parse(new TextDecoder().decode(bytes))
    return typeof email === 'string' ? { name: typeof name === 'string' ? name : email, email } : null
  } catch {
    return null
  }
}

export function rememberAccount(credential: string) {
  const account = readCredential(credential)
  if (account) localStorage.setItem(KEY, JSON.stringify(account))
}
