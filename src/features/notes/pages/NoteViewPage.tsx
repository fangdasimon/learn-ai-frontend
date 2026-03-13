import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Calendar, Clock } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useNote, useDeleteNote } from '../hooks/useNotes'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

export function Component() {
  const { id } = useParams()
  const navigate = useNavigate()
  const noteId = Number(id)

  const { data: note, isLoading } = useNote(noteId)
  const deleteMutation = useDeleteNote()

  const handleDelete = () => {
    if (!confirm('确定删除这篇笔记吗？')) return
    deleteMutation.mutate(noteId, {
      onSuccess: () => navigate('/notes'),
    })
  }

  if (isLoading || !note) {
    return (
      <div className="p-4 lg:p-6 space-y-4 max-w-4xl">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9" />
          <Skeleton className="h-7 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-[300px] w-full" />
      </div>
    )
  }

  const createdAt = new Date(note.createdAt).toLocaleString('zh-CN')
  const updatedAt = new Date(note.updatedAt).toLocaleString('zh-CN')

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/notes')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold flex-1 line-clamp-1">
          {note.title || '无标题'}
        </h2>
        <Button variant="outline" onClick={() => navigate(`/notes/${noteId}/edit`)}>
          <Pencil className="mr-2 h-4 w-4" />
          编辑
        </Button>
        <Button variant="outline" size="icon" onClick={handleDelete} disabled={deleteMutation.isPending}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>

      <div className="space-y-4 max-w-4xl">
        {/* Tags */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {note.tags.map((tag) => (
              <Badge key={tag.id} variant="secondary">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Time */}
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            创建于 {createdAt}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            更新于 {updatedAt}
          </span>
        </div>

        {/* Summary */}
        {note.summary && (
          <div className="rounded-md border bg-muted/50 p-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">摘要</p>
            <p className="text-sm">{note.summary}</p>
          </div>
        )}

        {/* Markdown Content */}
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {note.content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
