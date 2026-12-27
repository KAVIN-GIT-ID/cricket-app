import type { ImportFile, PastMatch } from '../../../shared/types'
import { baseApi } from '../../services/baseApi'

export type PastMatchItem = PastMatch & { key: string; teamName: string }

export const historyApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    history: b.query<PastMatchItem[], void>({
      query: () => '/history',
      extraOptions: { offline: true },
      providesTags: ['History'],
    }),
    importHistory: b.mutation<{ players: number; matches: number }, ImportFile>({
      query: (body) => ({ url: '/history/import', method: 'POST', body }),
      invalidatesTags: ['History', 'Teams'],
    }),
  }),
})

export const { useHistoryQuery, useImportHistoryMutation } = historyApi
