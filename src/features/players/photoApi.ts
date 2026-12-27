import { baseApi } from '../../services/baseApi'
import type { PhotoFiles } from './preparePhoto'

const photoApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    savePhoto: b.mutation<{ photo: string }, { player: string; files: PhotoFiles }>({
      query: ({ player, files }) => {
        const body = new FormData()
        body.set('full', files.full)
        body.set('thumb', files.thumb)
        return { url: `/photos/${player}`, method: 'PUT', body }
      },
      invalidatesTags: ['Dashboard'],
    }),
    removePhoto: b.mutation<unknown, string>({
      query: (player) => ({ url: `/photos/${player}`, method: 'DELETE' }),
      invalidatesTags: ['Dashboard'],
    }),
  }),
})

export const { useSavePhotoMutation, useRemovePhotoMutation } = photoApi
