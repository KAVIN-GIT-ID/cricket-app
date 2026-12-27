import { configureStore } from '@reduxjs/toolkit'
import { liveSlice } from '../features/live/liveSlice'
import { scoringSlice } from '../features/scoring/scoringSlice'
import { baseApi } from '../services/baseApi'

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    [liveSlice.reducerPath]: liveSlice.reducer,
    [scoringSlice.reducerPath]: scoringSlice.reducer,
  },
  middleware: (defaults) => defaults().concat(baseApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
