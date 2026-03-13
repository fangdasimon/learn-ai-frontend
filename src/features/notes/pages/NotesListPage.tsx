import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, FileText } from 'lucide-react'
import { useNotes, useDeleteNote } from '../hooks/useNotes'
import { useDebounce } from '@/hooks/useDebounce'
import { NoteCard, NoteCardSkeleton } from '../components/NoteCard'
import { SearchBar } from '../components/SearchBar'
import { Pagination } from '../components/Pagination'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function Component() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const debouncedKeyword = useDebounce(keyword, 300)

  const { data, isLoading } = useNotes({
    page,
    limit: 12,
    keyword: debouncedKeyword || undefined,
    order: 'desc',
  })

  const deleteMutation = useDeleteNote()

  const handleDelete = () => {
    if (deleteId !== null) {
      deleteMutation.mutate(deleteId, {
        onSettled: () => setDeleteId(null),
      })
    }
  }

  // 关键词变化时重置页码
  const handleKeywordChange = (value: string) => {
    setKeyword(value)
    setPage(1)
  }

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold">我的笔记</h2>
        <Button onClick={() => navigate('/notes/new')}>
          <Plus className="mr-2 h-4 w-4" />
          新建笔记
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6 max-w-md">
        <SearchBar value={keyword} onChange={handleKeywordChange} />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <NoteCardSkeleton key={i} />
          ))}
        </div>
      ) : data && data.data.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.data.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={(id) => setDeleteId(id)}
              />
            ))}
          </div>
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="mb-1 text-lg font-medium">
            {debouncedKeyword ? '没有找到匹配的笔记' : '还没有笔记'}
          </h3>
          <p className="mb-4 text-sm text-muted-foreground">
            {debouncedKeyword ? '试试其他关键词' : '点击「新建笔记」开始记录'}
          </p>
          {!debouncedKeyword && (
            <Button onClick={() => navigate('/notes/new')}>
              <Plus className="mr-2 h-4 w-4" />
              新建笔记
            </Button>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              此操作无法撤销，确定要删除这条笔记吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
