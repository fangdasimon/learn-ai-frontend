import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useNote, useCreateNote, useUpdateNote } from '../hooks/useNotes'
import { MarkdownEditor } from '../components/MarkdownEditor'
import { TagInput } from '../components/TagInput'
import { NoteToolbar } from '../components/NoteToolbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

export function Component() {
  const { id } = useParams()
  const navigate = useNavigate()
  const noteId = id ? Number(id) : undefined
  const isEditing = !!noteId

  const { data: note, isLoading } = useNote(noteId ?? 0)
  const createMutation = useCreateNote()
  const updateMutation = useUpdateNote()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [summary, setSummary] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)
  const [editorKey, setEditorKey] = useState(0)
  const createdIdRef = useRef<number | null>(null)

  // 编辑模式：加载已有数据
  useEffect(() => {
    if (note && !initialized) {
      setTitle(note.title)
      setContent(note.content)
      setTags(note.tags.map((t) => t.name))
      setSummary(note.summary)
      setInitialized(true)
    }
  }, [note, initialized])

  // 新建模式：标记为已初始化
  useEffect(() => {
    if (!isEditing) {
      setInitialized(true)
    }
  }, [isEditing])

  const isSaving = createMutation.isPending || updateMutation.isPending

  // 获取当前有效的 noteId（编辑模式用 URL id，新建模式用 createdIdRef）
  const effectiveNoteId = noteId ?? createdIdRef.current ?? undefined

  const handleSave = useCallback(() => {
    if (!title.trim()) {
      toast.error('请输入标题')
      return
    }

    const data = { title: title.trim(), content, tags }

    if (isEditing) {
      updateMutation.mutate(
        { id: noteId!, data },
        {
          onSuccess: () => {
            toast.success('保存成功')
            navigate(`/notes/${noteId}`)
          },
        },
      )
    } else if (createdIdRef.current) {
      updateMutation.mutate(
        { id: createdIdRef.current, data },
        {
          onSuccess: () => {
            toast.success('保存成功')
            navigate(`/notes/${createdIdRef.current}`)
          },
        },
      )
    } else {
      createMutation.mutate(data, {
        onSuccess: (newNote) => {
          createdIdRef.current = newNote.id
          navigate(`/notes/${newNote.id}/edit`, { replace: true })
        },
      })
    }
  }, [title, content, tags, isEditing, noteId, createMutation, updateMutation, navigate])

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent)
    // 重新挂载编辑器以显示润色后的内容
    setEditorKey((k) => k + 1)
  }, [])

  if (isEditing && isLoading) {
    return (
      <div className="p-4 lg:p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    )
  }

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(isEditing ? `/notes/${noteId}` : '/notes')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold flex-1">
          {isEditing ? '编辑笔记' : '新建笔记'}
        </h2>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          保存
        </Button>
      </div>

      <div className="space-y-4 max-w-4xl">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">标题</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入笔记标题..."
            className="text-lg"
          />
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label>标签</Label>
          <TagInput tags={tags} onChange={setTags} />
        </div>

        {/* AI Toolbar */}
        <NoteToolbar
          noteId={effectiveNoteId}
          content={content}
          tags={tags}
          onTagsChange={setTags}
          onContentChange={handleContentChange}
          onSummaryGenerated={setSummary}
        />

        {/* Summary display */}
        {summary && (
          <div className="rounded-md border bg-muted/50 p-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">摘要</p>
            <p className="text-sm">{summary}</p>
          </div>
        )}

        {/* Editor */}
        <div className="space-y-2">
          <Label>内容</Label>
          {initialized && (
            <MarkdownEditor
              key={editorKey}
              defaultValue={content}
              onChange={setContent}
            />
          )}
        </div>
      </div>
    </div>
  )
}
