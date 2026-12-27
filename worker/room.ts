import { DurableObject } from 'cloudflare:workers'
import { and, asc, eq, gt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import { MAX_EVENTS, ScoringError, parseEvent, replay, summarise } from '../shared/scoring'
import { matchStats } from '../shared/stats'
import type { Head, LiveMessage, MatchEvent, SyncRequest } from '../shared/types'
import type { Env } from './env'
import { events, matches } from './schema'

export type SyncResult =
  | { ok: true; head: Head }
  | { ok: false; reason: 'missing' }
  | { ok: false; reason: 'conflict'; events: MatchEvent[] }
  | { ok: false; reason: 'invalid'; message: string }

export async function loadEvents(d1: D1Database, matchId: string): Promise<MatchEvent[]> {
  const rows = await drizzle(d1).select().from(events).where(eq(events.matchId, matchId)).orderBy(asc(events.seq))
  return rows.map((r) => ({ ...r.data, eid: r.eid }))
}

/** One per match. All score changes go through here in order, then out to every viewer. */
export class MatchRoom extends DurableObject<Env> {
  private queue: Promise<unknown> = Promise.resolve()

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    // Answered without waking the object, so idle viewers cost no compute time.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'))
  }

  private db = (demo: boolean) => (demo ? this.env.DEMO_DB : this.env.DB)

  sync(matchId: string, req: SyncRequest, demo: boolean): Promise<SyncResult> {
    const run = this.queue.then(() => this.applySync(matchId, req, this.db(demo)))
    this.queue = run.catch(() => {})
    return run
  }

  private async applySync(matchId: string, req: SyncRequest, d1: D1Database): Promise<SyncResult> {
    const db = drizzle(d1)
    const match = await db.select().from(matches).where(eq(matches.id, matchId)).get()
    if (!match) return { ok: false, reason: 'missing' }
    const stored = await loadEvents(d1, matchId)
    if (req.expected.count !== match.eventCount || req.expected.last !== match.lastEid)
      return { ok: false, reason: 'conflict', events: stored }

    let added: MatchEvent[]
    let summary
    let stats
    const kept = stored.slice(0, req.from)
    try {
      if (!Number.isInteger(req.from) || req.from < 0 || req.from > stored.length)
        throw new ScoringError('Bad position')
      added = req.events.map(parseEvent)
      if (kept.length + added.length > MAX_EVENTS) throw new ScoringError('This match is too long')
      const all = [...kept, ...added]
      if (new Set(all.map((e) => e.eid)).size !== all.length) throw new ScoringError('Duplicate event')
      const state = replay(match.setup, all)
      summary = summarise(match.setup, state)
      stats = state.phase === 'done' ? matchStats(match.setup, state) : null
    } catch (e) {
      if (e instanceof ScoringError) return { ok: false, reason: 'invalid', message: e.message }
      throw e
    }

    const now = Date.now()
    const head: Head = { count: kept.length + added.length, last: added.at(-1)?.eid ?? kept.at(-1)?.eid ?? null }
    // A D1 batch is one transaction: the balls and the summary change together or not at all.
    await db.batch([
      db
        .update(matches)
        .set({ summary, stats, eventCount: head.count, lastEid: head.last })
        .where(eq(matches.id, matchId)),
      ...(req.from < stored.length
        ? [db.delete(events).where(and(eq(events.matchId, matchId), gt(events.seq, req.from)))]
        : []),
      ...added.map(({ eid, ...data }, n) =>
        db.insert(events).values({ matchId, seq: req.from + n + 1, eid, data, createdAt: now }),
      ),
    ])
    this.broadcast({ type: 'sync', from: req.from, prev: kept.at(-1)?.eid ?? null, events: added })
    return { ok: true, head }
  }

  /** Called with /<matchId>, plus ?demo for demo matches, once the Worker has checked that the match exists. */
  async fetch(request: Request): Promise<Response> {
    const { 0: client, 1: server } = new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    // Sent after joining, so a ball scored while connecting is never missed.
    const { pathname, searchParams } = new URL(request.url)
    const id = pathname.slice(1)
    const row = await drizzle(this.db(searchParams.has('demo')))
      .select({ count: matches.eventCount, last: matches.lastEid })
      .from(matches)
      .where(eq(matches.id, id))
      .get()
    server.send(JSON.stringify(row ? { type: 'head', ...row } : { type: 'deleted' }))
    return new Response(null, { status: 101, webSocket: client })
  }

  removed() {
    this.broadcast({ type: 'deleted' })
    for (const ws of this.ctx.getWebSockets()) ws.close(1000, 'deleted')
  }

  private broadcast(message: LiveMessage) {
    const text = JSON.stringify(message)
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(text)
      } catch {
        // Already closing; the viewer reconnects by itself.
      }
    }
  }

  webSocketMessage() {}
}
