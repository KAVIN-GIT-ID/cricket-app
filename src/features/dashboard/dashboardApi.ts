import { useMemo } from 'react'
import { type DashboardData, buildDashboard } from '../../../shared/stats'
import type { ImportFile } from '../../../shared/types'
import { baseApi, errorMessage } from '../../services/baseApi'

const dashboardApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    dashboard: b.query<DashboardData, void>({
      query: () => '/dashboard',
      extraOptions: { offline: true },
      providesTags: ['Dashboard'],
    }),
    importHistory: b.mutation<{ players: number; matches: number }, ImportFile>({
      query: (body) => ({ url: '/history/import', method: 'POST', body }),
      invalidatesTags: ['Dashboard', 'Teams'],
    }),
  }),
})

export const { useDashboardQuery, useImportHistoryMutation } = dashboardApi

export function useDashboard() {
  // A match may have finished since the last visit.
  const { data, error, refetch } = useDashboardQuery(undefined, { refetchOnMountOrArgChange: 30 })
  const stats = useMemo(() => (data ? buildDashboard(data) : null), [data])
  return { data, stats, error: errorMessage(error), refetch }
}
