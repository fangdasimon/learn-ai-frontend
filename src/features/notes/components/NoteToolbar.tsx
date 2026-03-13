import { Sparkles, Tags, Wand2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useGenerateSummary, useRecommendTags, usePolishContent } from '../hooks/useNoteAI'

interface NoteToolbarProps {
  noteId?: number
  content: string
  tags: string[]
  onTagsChange: (tags: string[]) => void
  onContentChange: (content: string) => void
  onSummaryGenerated?: (summary: string) => void
}

export function NoteToolbar({
  noteId,
  content,
  tags,
  onTagsChange,
  onContentChange,
  onSummaryGenerated,
}: NoteToolbarProps) {
  const summaryMutation = useGenerateSummary()
  const tagsMutation = useRecommendTags()
  const polishMutation = usePolishContent()

  const handleSummary = () => {
    if (!noteId) {
      toast.error('请先保存笔记再生成摘要')
      return
    }
    if (!content.trim()) {
      toast.error('笔记内容为空，无法生成摘要')
      return
    }
    summaryMutation.mutate(noteId, {
      onSuccess: (note) => {
        toast.success('摘要已生成')
        onSummaryGenerated?.(note.summary || '')
      },
      onError: () => toast.error('生成摘要失败，请稍后重试'),
    })
  }

  const handleRecommendTags = () => {
    if (!content.trim()) {
      toast.error('笔记内容为空，无法推荐标签')
      return
    }
    tagsMutation.mutate(content, {
      onSuccess: (recommended) => {
        const valid = recommended.filter((t): t is string => typeof t === 'string' && t.trim() !== '')
        if (valid.length === 0) {
          toast.info('未能生成推荐标签')
          return
        }
        toast.success(`推荐了 ${valid.length} 个标签`)
      },
      onError: () => toast.error('推荐标签失败，请稍后重试'),
    })
  }

  const handlePolish = () => {
    if (!content.trim()) {
      toast.error('笔记内容为空，无法润色')
      return
    }
    polishMutation.mutate(content, {
      onSuccess: (polished) => {
        onContentChange(polished)
        toast.success('内容已润色')
      },
      onError: () => toast.error('内容润色失败，请稍后重试'),
    })
  }

  const addRecommendedTag = (tag: string) => {
    if (!tags.includes(tag)) {
      onTagsChange([...tags, tag])
    }
    // 从推荐列表中隐藏已添加的
  }

  const isAnyLoading = summaryMutation.isPending || tagsMutation.isPending || polishMutation.isPending

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">AI 助手</span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSummary}
          disabled={isAnyLoading}
        >
          {summaryMutation.isPending ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          )}
          生成摘要
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRecommendTags}
          disabled={isAnyLoading}
        >
          {tagsMutation.isPending ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Tags className="mr-1.5 h-3.5 w-3.5" />
          )}
          推荐标签
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handlePolish}
          disabled={isAnyLoading}
        >
          {polishMutation.isPending ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Wand2 className="mr-1.5 h-3.5 w-3.5" />
          )}
          内容润色
        </Button>
      </div>

      {/* 推荐标签结果 */}
      {(() => {
        const validTags = tagsMutation.data?.filter(
          (t): t is string => typeof t === 'string' && t.trim() !== '',
        )
        if (!validTags || validTags.length === 0) return null
        return (
          <div className="rounded-md border bg-muted/50 p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2">推荐标签（点击添加）</p>
            <div className="flex flex-wrap gap-1.5">
              {validTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={tags.includes(tag) ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => addRecommendedTag(tag)}
                >
                  {tags.includes(tag) ? '✓ ' : '+ '}
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
