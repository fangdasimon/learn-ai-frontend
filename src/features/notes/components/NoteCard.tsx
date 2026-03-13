import { useNavigate } from 'react-router-dom'
import { Trash2, FileText } from 'lucide-react'
import type { Note } from '@/api/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface NoteCardProps {
  note: Note
  onDelete: (id: number) => void
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const navigate = useNavigate()

  const preview = note.content.length > 120
    ? note.content.slice(0, 120) + '...'
    : note.content

  const timeStr = new Date(note.createdAt).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <Card
      className="group cursor-pointer transition-shadow hover:shadow-md"
      onClick={() => navigate(`/notes/${note.id}`)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base leading-snug">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="line-clamp-1">{note.title || '无标题'}</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(note.id)
            }}
          >
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {note.summary && (
          <p className="text-xs text-primary/80 italic">
            {note.summary}
          </p>
        )}
        <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-line">
          {preview}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {note.tags.map((tag) => (
              <Badge key={tag.id} variant="secondary" className="text-xs">
                {tag.name}
              </Badge>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{timeStr}</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function NoteCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-muted" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
        </div>
        <div className="flex gap-1">
          <div className="h-5 w-12 animate-pulse rounded bg-muted" />
          <div className="h-5 w-10 animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  )
}
