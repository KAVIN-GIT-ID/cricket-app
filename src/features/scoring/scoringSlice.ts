import { type PayloadAction, createSlice } from '@reduxjs/toolkit'
import type { View } from './scorer'

type ScoringState = { view: View | null; error: string | null }
const initialState: ScoringState = { view: null, error: null }

/** What the scoring screen shows. The Scorer decides what is stored and sent. */
export const scoringSlice = createSlice({
  name: 'scoring',
  initialState,
  reducers: {
    opened: () => initialState,
    viewChanged: (s, { payload }: PayloadAction<View>) => ({ ...s, view: payload }),
    errorChanged: (s, { payload }: PayloadAction<string | null>) => void (s.error = payload),
  },
})

export const { opened, viewChanged, errorChanged } = scoringSlice.actions
