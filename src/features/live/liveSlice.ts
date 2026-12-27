import { type PayloadAction, createSlice } from '@reduxjs/toolkit'

export type Connection = 'connecting' | 'live' | 'deleted'

export const liveSlice = createSlice({
  name: 'live',
  initialState: {} as Record<string, Connection>,
  reducers: {
    connectionChanged: (s, { payload }: PayloadAction<{ id: string; connection: Connection }>) => {
      s[payload.id] = payload.connection
    },
  },
})

export const { connectionChanged } = liveSlice.actions
