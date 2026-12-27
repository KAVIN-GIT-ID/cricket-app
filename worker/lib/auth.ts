import { and, eq, gt, lt } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import type { Context, MiddlewareHandler } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import type { Env } from '../env'
import { sessions, users } from '../schema'

export type User = { id: string; name: string }
export type App = { Bindings: Env; Variables: { user: User } }

const COOKIE = 'sid'
const DAYS = 60
const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
const hash = async (value: string) =>
  hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))))

export async function currentUser(c: Context<App>): Promise<User | null> {
  const token = getCookie(c, COOKIE)
  if (!token) return null
  const row = await drizzle(c.env.DB)
    .select({ id: users.id, name: users.name })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, await hash(token)), gt(sessions.expiresAt, Date.now())))
    .get()
  return row ?? null
}

export const requireUser: MiddlewareHandler<App> = async (c, next) => {
  const user = await currentUser(c)
  if (!user) return c.json({ error: 'Please sign in' }, 401)
  c.set('user', user)
  await next()
}

export async function signIn(c: Context<App>, googleSub: string, name: string): Promise<User> {
  const db = drizzle(c.env.DB)
  const now = Date.now()
  const user = await db
    .insert(users)
    .values({ id: crypto.randomUUID(), googleSub, name, createdAt: now })
    .onConflictDoUpdate({ target: users.googleSub, set: { name } })
    .returning({ id: users.id, name: users.name })
    .get()
  const token = hex(crypto.getRandomValues(new Uint8Array(32)))
  await db.batch([
    db.delete(sessions).where(and(eq(sessions.userId, user.id), lt(sessions.expiresAt, now))),
    db.insert(sessions).values({ id: await hash(token), userId: user.id, expiresAt: now + DAYS * 86_400_000 }),
  ])
  setCookie(c, COOKIE, token, { httpOnly: true, secure: true, sameSite: 'Lax', path: '/', maxAge: DAYS * 86_400 })
  return user
}

export async function signOut(c: Context<App>) {
  const token = getCookie(c, COOKIE)
  if (token)
    await drizzle(c.env.DB)
      .delete(sessions)
      .where(eq(sessions.id, await hash(token)))
  deleteCookie(c, COOKIE, { path: '/', secure: true })
}

export async function verifyGoogle(credential: string, clientId: string) {
  const { payload } = await jwtVerify(credential, googleKeys, {
    audience: clientId,
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    algorithms: ['RS256'],
  })
  return { sub: payload.sub!, name: typeof payload.name === 'string' ? payload.name.slice(0, 80) : 'Scorer' }
}

/** Needs both the local-only variable and a localhost address, so it cannot work once deployed. */
export const devLoginAllowed = (c: Context<App>) =>
  c.env.DEV_LOGIN === '1' && ['localhost', '127.0.0.1'].includes(new URL(c.req.url).hostname)
