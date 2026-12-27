import { ScoringError, replay } from '../../../shared/scoring'
import type { EventBody, MatchEvent, MatchInfo, SyncRequest } from '../../../shared/types'
import { ApiError, type MatchData } from '../../services/http'

export type SyncStatus = 'saved' | 'saving' | 'offline' | 'signin' | 'conflict' | 'error'

type Saved = {
  info: MatchInfo
  events: MatchEvent[]
  /** Event ids the server is known to hold. */
  confirmed: string[]
  /** Ids sent since the last reply. The server may or may not hold them. Null when nothing is in doubt. */
  sent: string[] | null
}

export type Deps = {
  load: () => Promise<Saved | undefined>
  save: (s: Saved) => Promise<void>
  fetchMatch: () => Promise<MatchData>
  send: (req: SyncRequest) => Promise<unknown>
  retryMs?: number
}

export type View = { info: MatchInfo; events: MatchEvent[]; status: SyncStatus; message: string | null }

const ids = (events: MatchEvent[]) => events.map((e) => e.eid)
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])

/**
 * Keeps the score on this device first and copies it to the server when it can.
 * Every tap is stored locally before anything is sent, so losing signal never loses a ball.
 */
export class Scorer {
  private data: Saved | null = null
  private view: View | null = null
  private status: SyncStatus = 'saving'
  private message: string | null = null
  private theirs: MatchEvent[] | null = null
  private pushing = false
  private stopped = false
  private timer: ReturnType<typeof setTimeout> | undefined
  private listeners = new Set<() => void>()

  constructor(private deps: Deps) {}

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }
  snapshot = () => this.view

  async open() {
    this.stopped = false
    const local = await this.deps.load()
    if (local) {
      this.data = local
      this.emit()
    }
    try {
      const { info, events, canScore } = await this.deps.fetchMatch()
      if (!canScore) {
        if (!local)
          throw new ApiError(403, 'Only the person who created this match can score it. Sign in with that account.')
        return this.set('signin')
      }
      const mine = this.data
      // Balls may have been scored while this was loading, so only replace a copy with nothing unsent.
      if (!mine || (!mine.sent && same(ids(mine.events), mine.confirmed))) {
        this.data = { info, events, confirmed: ids(events), sent: null }
        await this.persist()
        this.set('saved')
      } else if (this.reconcile(events)) await this.push()
    } catch (e) {
      if (!this.data) throw e
      this.failed(e)
    }
  }

  close() {
    this.stopped = true
    clearTimeout(this.timer)
  }

  /** Returns an error message if the event is not allowed. */
  add(body: EventBody): string | null {
    const d = this.data!
    const event = { ...body, eid: crypto.randomUUID() } as MatchEvent
    try {
      replay(d.info, [...d.events, event])
    } catch (e) {
      if (e instanceof ScoringError) return e.message
      throw e
    }
    this.change([...d.events, event])
    return null
  }

  undo() {
    if (this.data!.events.length) this.change(this.data!.events.slice(0, -1))
  }

  /** After a conflict: keep this device's score, or take the other one. */
  async resolve(keep: 'mine' | 'theirs') {
    const d = this.data
    if (!d || !this.theirs) return
    d.confirmed = ids(this.theirs)
    d.sent = null
    if (keep === 'theirs') d.events = this.theirs
    this.theirs = null
    this.set('saving')
    await this.persist()
    await this.push()
  }

  retry = () => {
    if (this.data && !this.theirs) void this.push()
  }

  private change(events: MatchEvent[]) {
    this.data = { ...this.data!, events }
    if (this.status === 'saved') this.status = 'saving'
    this.emit()
    void this.persist().then(() => this.push())
  }

  private async push(): Promise<void> {
    if (this.pushing || this.theirs || this.stopped) return
    clearTimeout(this.timer)
    this.pushing = true
    try {
      while (this.data && !this.stopped) {
        const { events, confirmed, sent } = this.data
        const local = ids(events)
        if (!sent && same(local, confirmed)) return this.set('saved')
        let from = 0
        while (from < local.length && local[from] === confirmed[from]) from++
        this.set('saving')
        this.data.sent = [...new Set([...(sent ?? []), ...local])]
        await this.persist()
        try {
          await this.deps.send({
            expected: { count: confirmed.length, last: confirmed.at(-1) ?? null },
            from,
            events: events.slice(from),
          })
          this.data.confirmed = local
          this.data.sent = null
          await this.persist()
        } catch (e) {
          if (e instanceof ApiError && e.status === 409 && e.body.events) {
            if (this.reconcile(e.body.events)) continue
            return
          }
          return this.failed(e)
        }
      }
    } finally {
      this.pushing = false
    }
  }

  /** True if the server's score is one this device already knows about; otherwise the scorer must choose. */
  private reconcile(server: MatchEvent[]): boolean {
    const d = this.data!
    const held = ids(server)
    const known = d.sent && new Set([...d.confirmed, ...d.sent])
    if (same(held, d.confirmed) || same(held, ids(d.events)) || (known && held.every((id) => known.has(id)))) {
      d.confirmed = held
      d.sent = null
      return true
    }
    this.theirs = server
    this.set('conflict')
    return false
  }

  private failed(e: unknown) {
    const status = e instanceof ApiError ? e.status : 0
    if (status === 401) return this.set('signin')
    if (status >= 400 && status < 500 && status !== 429) return this.set('error', (e as ApiError).message)
    this.set('offline')
    if (!this.stopped) this.timer = setTimeout(this.retry, this.deps.retryMs ?? 8000)
  }

  private persist = () => this.deps.save(structuredClone(this.data!))

  private set(status: SyncStatus, message: string | null = null) {
    this.status = status
    this.message = message
    this.emit()
  }

  private emit() {
    if (this.data)
      this.view = { info: this.data.info, events: this.data.events, status: this.status, message: this.message }
    this.listeners.forEach((fn) => fn())
  }
}
