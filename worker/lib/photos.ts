import type { Context } from 'hono'
import type { App } from './auth'

export const SIZES = ['full', 'thumb'] as const
export type Size = (typeof SIZES)[number]

/** `assests` is the folder's real spelling in the bucket. Demo photos have a folder of their own. */
export const photoKey = (c: Context<App>, player: string, version: string, size: Size) =>
  `assests/${c.env.demo ? 'demo/' : ''}players/${player}/${version}-${size}.jpg`

/** Deletes the files of players who had a picture. */
export async function removePhotos(c: Context<App>, list: { id: string; photo: string | null }[]) {
  const keys = list.flatMap(({ id, photo }) => (photo ? SIZES.map((size) => photoKey(c, id, photo, size)) : []))
  if (keys.length) await c.env.PHOTOS.delete(keys)
}
