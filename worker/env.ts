import type { MatchRoom } from './room'

export type Env = {
  DB: D1Database
  ROOMS: DurableObjectNamespace<MatchRoom>
  GOOGLE_CLIENT_ID: string
  DEV_LOGIN?: string
  /** Secrets. Changing a code signs out everyone who used the old one. */
  TEAM_CODE?: string
  SCORER_CODE?: string
  /** Google accounts that can score, separated by commas. Every other Google account can only view. */
  ALLOWED_EMAILS?: string
}
