import { baseApi } from '../../services/baseApi'
import { type MatchData, api } from '../../services/http'
import { followMatch } from './followMatch'
import { connectionChanged } from './liveSlice'

export const liveApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    match: b.query<MatchData, string>({
      query: (id) => `/matches/${id}`,
      keepUnusedDataFor: 5,
      providesTags: ['Session'],
      /** The socket lives exactly as long as someone is looking at this match. */
      async onCacheEntryAdded(id, { cacheDataLoaded, cacheEntryRemoved, getCacheEntry, updateCachedData, dispatch }) {
        try {
          await cacheDataLoaded
        } catch {
          return
        }
        const stop = followMatch({
          id,
          getEvents: () => getCacheEntry().data?.events ?? [],
          setEvents: (events) => updateCachedData((d) => void (d.events = events)),
          reload: async () => (await api<MatchData>(`/matches/${id}`)).events,
          onConnection: (connection) => dispatch(connectionChanged({ id, connection })),
        })
        await cacheEntryRemoved
        stop()
      },
    }),
  }),
})

export const { useMatchQuery } = liveApi
