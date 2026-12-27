import { createBrowserRouter } from 'react-router'
import { RequireAuth } from '../features/auth/RequireAuth'
import { NotFound, RouteError } from './RouteError'
import { RootLayout } from './RootLayout'

/** Pages load on demand. The service worker still caches all of them for offline use. */
export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      { path: 'm/:id', lazy: async () => ({ Component: (await import('../features/live/MatchPage')).MatchPage }) },
      {
        Component: RequireAuth,
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('../features/matches/MatchListPage')).MatchListPage }),
          },
          {
            path: 'new',
            lazy: async () => ({ Component: (await import('../features/matches/NewMatchPage')).NewMatchPage }),
          },
          {
            path: 'history',
            lazy: async () => ({ Component: (await import('../features/history/HistoryPage')).HistoryPage }),
          },
          { path: 'teams', lazy: async () => ({ Component: (await import('../features/teams/TeamsPage')).TeamsPage }) },
          {
            path: 'm/:id/score',
            lazy: async () => ({ Component: (await import('../features/scoring/ScorePage')).ScorePage }),
          },
        ],
      },
      { path: '*', Component: NotFound },
    ],
  },
])
