import { type BaseQueryFn, createApi } from '@reduxjs/toolkit/query/react'
import { ApiError, api } from './http'

export type QueryArgs = string | { url: string; method: 'POST' | 'PUT' | 'DELETE'; body?: unknown }
export type QueryError = { status: number; message: string }
/** `offline` keeps the last good answer on this device and uses it when there is no signal. */
type Extra = { offline?: boolean } | undefined

const PREFIX = 'offline:'

export function clearOfflineCopies() {
  for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key)
  if ('caches' in window) void caches.delete('photos')
}

const baseQuery: BaseQueryFn<QueryArgs, unknown, QueryError, Extra> = async (args, _api, extra) => {
  const { url, method, body } = typeof args === 'string' ? { url: args, method: 'GET', body: undefined } : args
  try {
    const data = await api<unknown>(url, method, body)
    if (extra?.offline) localStorage.setItem(PREFIX + url, JSON.stringify(data))
    return { data }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e
    const copy = extra?.offline && e.status === 0 ? localStorage.getItem(PREFIX + url) : null
    if (copy) return { data: JSON.parse(copy) }
    return { error: { status: e.status, message: e.message } }
  }
}

/** Each feature adds its own endpoints with `injectEndpoints`. */
export const baseApi = createApi({
  baseQuery,
  tagTypes: ['Session', 'Teams', 'Matches', 'Dashboard'],
  endpoints: () => ({}),
})

export const errorMessage = (e: unknown): string | null =>
  !e
    ? null
    : typeof e === 'object' && 'message' in e && typeof e.message === 'string'
      ? e.message
      : 'Something went wrong. Please try again.'
