import { useMutation } from '@tanstack/react-query'
import { notesApi } from '@/api/notes'

export function useGenerateSummary() {
  return useMutation({
    mutationFn: (noteId: number) => notesApi.generateSummary(noteId),
  })
}

export function useRecommendTags() {
  return useMutation({
    mutationFn: (content: string) => notesApi.recommendTags(content),
  })
}

export function usePolishContent() {
  return useMutation({
    mutationFn: (content: string) => notesApi.polish(content),
  })
}
