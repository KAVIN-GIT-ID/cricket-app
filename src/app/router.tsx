import { createBrowserRouter } from 'react-router'
import { RequireAuth, RequireScorer } from '../features/auth/RequireAuth'
import { MemberLayout } from './MemberLayout'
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
            Component: MemberLayout,
            children: [
              {
                index: true,
                lazy: async () => ({ Component: (await import('../features/dashboard/TeamPage')).TeamPage }),
              },
              {
                path: 'players',
                lazy: async () => ({ Component: (await import('../features/players/PlayersPage')).PlayersPage }),
              },
              {
                path: 'players/:id',
                lazy: async () => ({ Component: (await import('../features/players/PlayerPage')).PlayerPage }),
              },
              {
                path: 'results',
                lazy: async () => ({ Component: (await import('../features/history/HistoryPage')).HistoryPage }),
              },
              {
                path: 'matches',
                lazy: async () => ({ Component: (await import('../features/matches/MatchListPage')).MatchListPage }),
              },
              {
                path: 'teams',
                lazy: async () => ({ Component: (await import('../features/teams/TeamsPage')).TeamsPage }),
              },
            ],
          },
          {
            Component: RequireScorer,
            children: [
              {
                path: 'new',
                lazy: async () => ({ Component: (await import('../features/matches/NewMatchPage')).NewMatchPage }),
              },
              {
                path: 'm/:id/score',
                lazy: async () => ({ Component: (await import('../features/scoring/ScorePage')).ScorePage }),
              },
            ],
          },
        ],
      },
      { path: '*', Component: NotFound },
    ],
  },
])
