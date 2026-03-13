import apiClient from './client'
import type { Tag } from './types'

export const tagsApi = {
  list: () => apiClient.get<never, Tag[]>('/tags'),

  create: (name: string) => apiClient.post<never, Tag>('/tags', { name }),

  delete: (id: number) => apiClient.delete(`/tags/${id}`),
}
