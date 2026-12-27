import { baseApi } from '../../services/baseApi'
import type { MatchListItem } from '../../services/http'

export type NewMatch = {
  overs: number
  freeHit: boolean
  battingFirst: 0 | 1
  tossWonBy: 0 | 1
  sides: { teamId: string; players: string[] }[]
}

export const matchesApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    matches: b.query<MatchListItem[], void>({
      query: () => '/matches',
      extraOptions: { offline: true },
      providesTags: ['Matches'],
    }),
    createMatch: b.mutation<{ id: string }, NewMatch>({
      query: (body) => ({ url: '/matches', method: 'POST', body }),
      invalidatesTags: ['Matches'],
    }),
    deleteMatch: b.mutation<unknown, string>({
      query: (id) => ({ url: `/matches/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Matches'],
    }),
  }),
})

export const { useMatchesQuery, useCreateMatchMutation, useDeleteMatchMutation } = matchesApi
