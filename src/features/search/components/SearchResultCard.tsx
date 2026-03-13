import { useNavigate } from 'react-router-dom'
import { FileText } from 'lucide-react'
import type { SearchResult } from '@/api/types'

interface SearchResultCardProps {
  result: SearchResult
}

export function SearchResultCard({ result }: SearchResultCardProps) {
  const navigate = useNavigate()
  const similarityPercent = Math.round(result.similarity * 100)

  return (
    <div
      className="cursor-pointer rounded-lg border p-4 transition-colors hover:bg-accent"
      onClick={() => navigate(`/notes/${result.noteId}`)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
          {result.noteTitle}
        </div>
        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          {similarityPercent}% 匹配
        </span>
      </div>
      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
        {result.content}
      </p>
    </div>
  )
}
