import { get, set } from 'idb-keyval'
import { useCallback, useEffect, useRef } from 'react'
import type { EventBody } from '../../../shared/types'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { type MatchData, api } from '../../services/http'
import { Scorer } from './scorer'
import { errorChanged, opened, viewChanged } from './scoringSlice'

export type AddEvent = (e: EventBody) => void

/** Runs one Scorer for this match and mirrors it into Redux. */
export function useScorer(id: string) {
  const dispatch = useAppDispatch()
  const { view, error } = useAppSelector((s) => s.scoring)
  const ref = useRef<Scorer | null>(null)

  useEffect(() => {
    const scorer = new Scorer({
      load: () => get(`match:${id}`),
      save: (s) => set(`match:${id}`, s),
      fetchMatch: () => api<MatchData>(`/matches/${id}`),
      send: (r) => api(`/matches/${id}/sync`, 'POST', r),
    })
    ref.current = scorer
    dispatch(opened())
    const unsubscribe = scorer.subscribe(() => {
      const next = scorer.snapshot()
      if (next) dispatch(viewChanged(next))
    })
    let current = true
    scorer.open().catch((e: Error) => current && dispatch(errorChanged(e.message)))
    window.addEventListener('online', scorer.retry)
    return () => {
      current = false
      window.removeEventListener('online', scorer.retry)
      unsubscribe()
      scorer.close()
    }
  }, [id, dispatch])

  const add = useCallback<AddEvent>(
    (e) => {
      dispatch(errorChanged(ref.current!.add(e)))
      navigator.vibrate?.(10)
    },
    [dispatch],
  )
  const undo = useCallback(() => {
    dispatch(errorChanged(null))
    ref.current!.undo()
  }, [dispatch])
  const resolve = useCallback((keep: 'mine' | 'theirs') => void ref.current!.resolve(keep), [])

  return { view: view?.info.id === id ? view : null, error, add, undo, resolve }
}
