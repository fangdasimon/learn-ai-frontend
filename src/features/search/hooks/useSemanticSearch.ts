import { useQuery } from '@tanstack/react-query'
import { notesApi } from '@/api/notes'

export function useSemanticSearch(query: string) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () => notesApi.semanticSearch(query),
    enabled: query.trim().length > 0,
  })
}
