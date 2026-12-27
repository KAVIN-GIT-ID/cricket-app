import { baseApi } from '../../services/baseApi'
import type { Team } from '../../services/http'

export type TeamInput = { id?: string; name: string; players: { id?: string; name: string }[] }

export const teamsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    teams: b.query<Team[], void>({ query: () => '/teams', providesTags: ['Teams'] }),
    saveTeam: b.mutation<Team, TeamInput>({
      query: ({ id, ...body }) =>
        id ? { url: `/teams/${id}`, method: 'PUT', body } : { url: '/teams', method: 'POST', body },
      invalidatesTags: ['Teams'],
    }),
    deleteTeam: b.mutation<unknown, string>({
      query: (id) => ({ url: `/teams/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Teams'],
    }),
  }),
})

export const { useTeamsQuery, useSaveTeamMutation, useDeleteTeamMutation } = teamsApi
