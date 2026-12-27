import type { MatchEvent, MatchInfo, MatchSummary, Side } from '../../shared/types'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body: { events?: MatchEvent[] } = {},
  ) {
    super(message)
  }
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const form = body instanceof FormData
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined || form ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined || form ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(form ? 45_000 : 12_000),
    })
  } catch {
    throw new ApiError(0, 'No connection. Check your internet and try again.')
  }
  const data = (await res.json().catch(() => null)) as ({ error?: string; events?: MatchEvent[] } & T) | null
  if (!res.ok || data === null)
    throw new ApiError(res.ok ? 502 : res.status, data?.error ?? 'Something went wrong. Please try again.', data ?? {})
  return data as T
}

export type User = { id: string; name: string; role: 'viewer' | 'scorer'; google: boolean }
export type Session = { user: User | null; googleClientId: string | null; codeLogin: boolean }
export type MatchListItem = {
  id: string
  createdAt: number
  overs: number
  names: [string, string]
  summary: MatchSummary
}
export type MatchData = { info: MatchInfo; events: MatchEvent[]; canScore: boolean }
export type Team = Side
