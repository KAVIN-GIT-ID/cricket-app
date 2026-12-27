import type { Context, MiddlewareHandler } from 'hono'
import { getCookie } from 'hono/cookie'
import type { App } from './auth'

export const DEMO_PREFIX = 'demo.'

/** From here on, this request can only reach the demo database, and `demo` keeps its rooms and photos apart. */
export function enterDemo(c: Context<App>) {
  const { GOOGLE_CLIENT_ID, ROOMS, PHOTOS, DEMO_DB, REVIEW_CODE } = c.env
  c.env = { GOOGLE_CLIENT_ID, ROOMS, PHOTOS, DEMO_DB, DB: DEMO_DB, SCORER_CODE: REVIEW_CODE, demo: true }
}

/** Demo cookies carry a prefix. Faking one gains nothing: the session must still exist in the demo database. */
export const useDemo: MiddlewareHandler<App> = async (c, next) => {
  if (getCookie(c, 'sid')?.startsWith(DEMO_PREFIX)) enterDemo(c)
  await next()
}
