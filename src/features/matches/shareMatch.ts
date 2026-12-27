import type { MatchInfo } from '../../../shared/types'

/** Returns a short label to show on the button. */
export async function shareMatch(id: string, info: MatchInfo): Promise<string> {
  const url = `${location.origin}/m/${id}`
  try {
    if (navigator.share) await navigator.share({ title: `${info.sides[0].name} v ${info.sides[1].name}`, url })
    else {
      await navigator.clipboard.writeText(url)
      return 'Link copied'
    }
  } catch (e) {
    if ((e as Error).name !== 'AbortError') return url
  }
  return ''
}
