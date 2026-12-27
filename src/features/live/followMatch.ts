import type { LiveMessage, MatchEvent } from '../../../shared/types'
import type { Connection } from './liveSlice'

type Options = {
  id: string
  getEvents: () => MatchEvent[]
  setEvents: (events: MatchEvent[]) => void
  /** Fetches the full list again. */
  reload: () => Promise<MatchEvent[]>
  onConnection: (c: Connection) => void
}

const BEAT_MS = 45_000

/** Follows a match over a WebSocket. Any gap in the updates triggers one clean reload. */
export function followMatch({ id, getEvents, setEvents, reload, onConnection }: Options): () => void {
  let stopped = false
  let ws: WebSocket | null = null
  let loading = false
  let stale = false
  let tries = 0
  let awaitingPong = false
  let retry: ReturnType<typeof setTimeout> | undefined

  const catchUp = async () => {
    stale = true
    if (loading) return
    loading = true
    try {
      while (stale && !stopped) {
        stale = false
        const events = await reload()
        if (!stopped) setEvents(events)
      }
    } catch {
      // Reconnecting compares scores again, which retries the reload.
      drop()
      reconnect()
    } finally {
      loading = false
    }
  }

  const onMessage = (m: LiveMessage) => {
    if (m.type === 'deleted') {
      stopped = true
      return onConnection('deleted')
    }
    if (loading) return void catchUp()
    const events = getEvents()
    if (m.type === 'head') {
      if (m.count !== events.length || m.last !== (events.at(-1)?.eid ?? null)) void catchUp()
      return
    }
    if (m.from > events.length || m.prev !== (events[m.from - 1]?.eid ?? null)) return void catchUp()
    setEvents([...events.slice(0, m.from), ...m.events])
  }

  const connect = () => {
    if (stopped || ws) return
    awaitingPong = false
    const socket = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/api/matches/${id}/live`)
    ws = socket
    socket.onopen = () => {
      tries = 0
      onConnection('live')
    }
    socket.onmessage = (e) => {
      if (e.data === 'pong') awaitingPong = false
      else onMessage(JSON.parse(e.data))
    }
    socket.onclose = () => {
      if (ws !== socket) return
      ws = null
      if (!stopped) onConnection('connecting')
      reconnect()
    }
  }

  // Spread out, so many viewers do not all return in the same second.
  const reconnect = () => {
    clearTimeout(retry)
    if (!stopped) retry = setTimeout(connect, Math.min(30_000, 1000 * 2 ** tries++) * (0.5 + Math.random()))
  }
  const drop = () => {
    const old = ws
    ws = null
    old?.close()
    if (!stopped) onConnection('connecting')
  }
  const wake = () => {
    if (document.visibilityState === 'hidden' || ws) return
    tries = 0
    reconnect()
  }
  // Phones can keep a dead socket "open" for minutes. A missed pong reveals it.
  const beat = setInterval(() => {
    if (ws?.readyState !== WebSocket.OPEN) return
    if (awaitingPong) {
      drop()
      reconnect()
    } else {
      awaitingPong = true
      ws.send('ping')
    }
  }, BEAT_MS)

  onConnection('connecting')
  connect()
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('online', wake)
  return () => {
    stopped = true
    drop()
    clearTimeout(retry)
    clearInterval(beat)
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener('online', wake)
  }
}
