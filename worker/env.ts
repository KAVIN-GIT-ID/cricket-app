import type { MatchRoom } from './room'

export type Env = {
  DB: D1Database
  ROOMS: DurableObjectNamespace<MatchRoom>
  GOOGLE_CLIENT_ID: string
  DEV_LOGIN?: string
}
