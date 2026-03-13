import apiClient from './client'
import type { Note, PaginatedResponse, PageOptions, SearchResult } from './types'

export const notesApi = {
  list: (params: PageOptions) =>
    apiClient.get<never, PaginatedResponse<Note>>('/notes', { params }),

  getById: (id: number) =>
    apiClient.get<never, Note>(`/notes/${id}`),

  create: (data: { title: string; content: string; tags?: string[] }) =>
    apiClient.post<never, Note>('/notes', data),

  update: (id: number, data: Partial<{ title: string; content: string; tags?: string[] }>) =>
    apiClient.patch<never, Note>(`/notes/${id}`, data),

  delete: (id: number) =>
    apiClient.delete(`/notes/${id}`),

  generateSummary: (id: number) =>
    apiClient.post<never, Note>(`/notes/${id}/summary`),

  recommendTags: (content: string) =>
    apiClient.get<never, string[]>('/notes/ai/recommend-tags', { params: { content } }),

  polish: (content: string) =>
    apiClient.post<never, string>('/notes/ai/polish', { content }),

  semanticSearch: (q: string) =>
    apiClient.get<never, SearchResult[]>('/notes/search', { params: { q } }),
}
