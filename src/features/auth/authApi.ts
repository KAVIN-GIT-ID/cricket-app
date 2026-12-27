import { baseApi, clearOfflineCopies } from '../../services/baseApi'
import type { Session, User } from '../../services/http'

export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    session: b.query<Session, void>({
      query: () => '/session',
      extraOptions: { offline: true },
      providesTags: ['Session'],
    }),
    signIn: b.mutation<
      User,
      { provider: 'google'; credential: string } | { provider: 'code'; code: string } | { provider: 'dev' }
    >({
      query: ({ provider, ...body }) => ({ url: `/auth/${provider}`, method: 'POST', body }),
      invalidatesTags: ['Session', 'Teams', 'Matches', 'Dashboard'],
    }),
    /** `forget` also deletes the name and email that came from Google. */
    signOut: b.mutation<unknown, { forget?: boolean }>({
      query: ({ forget }) => ({ url: forget ? '/auth/forget' : '/auth/logout', method: 'POST', body: {} }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        await queryFulfilled
          .catch(() => null)
          .then((done) => {
            if (!done) return
            clearOfflineCopies()
            dispatch(baseApi.util.resetApiState())
          })
      },
    }),
  }),
})

export const { useSessionQuery, useSignInMutation, useSignOutMutation } = authApi

/** Viewers can see everything but not change it. The server enforces this too. */
export const useIsScorer = () => useSessionQuery().data?.user?.role === 'scorer'
