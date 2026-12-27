import { createBrowserRouter } from 'react-router'
import { RequireAuth, RequireScorer } from '../features/auth/RequireAuth'
import { FocusLayout, MemberLayout } from './AppLayout'
import { NotFound, RouteError } from './RouteError'
import { RootLayout } from './RootLayout'

/** Pages load on demand. The service worker still caches all of them for offline use. */
export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: () => null,
    children: [
      {
        Component: FocusLayout,
        children: [
          { path: 'm/:id', lazy: async () => ({ Component: (await import('../features/live/MatchPage')).MatchPage }) },
        ],
      },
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
                path: 'players/compare',
                lazy: async () => ({ Component: (await import('../features/players/ComparePage')).ComparePage }),
              },
              {
                path: 'players/:id',
                lazy: async () => ({ Component: (await import('../features/players/PlayerPage')).PlayerPage }),
              },
              {
                path: 'partnerships/:place',
                lazy: async () => ({
                  Component: (await import('../features/dashboard/PartnershipPage')).PartnershipPage,
                }),
              },
              {
                path: 'results',
                lazy: async () => ({ Component: (await import('../features/history/HistoryPage')).HistoryPage }),
              },
              {
                path: 'results/:key',
                lazy: async () => ({ Component: (await import('../features/history/ResultPage')).ResultPage }),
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
            Component: FocusLayout,
            children: [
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
        ],
      },
      { path: '*', Component: NotFound },
    ],
  },
])
