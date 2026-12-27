import { useCallback, useState, useSyncExternalStore } from 'react'

/** Matches Tailwind's `lg` and `2xl`. Only for content that a phone should not load at all; use classes for the rest. */
const QUERY = { lg: '(min-width: 64rem)', '2xl': '(min-width: 96rem)' }

export function useScreen(size: keyof typeof QUERY) {
  const query = QUERY[size]
  const watch = useCallback(
    (changed: () => void) => {
      const list = matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    [query],
  )
  return useSyncExternalStore(watch, () => matchMedia(query).matches)
}

/** The width of an element in pixels, for charts that draw to fit. */
export function useWidth(initial: number) {
  const [width, setWidth] = useState(initial)
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const now = Math.round(entry.contentRect.width)
      // Zero means not laid out yet: keep the last width rather than draw backwards.
      if (now) setWidth(now)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}
