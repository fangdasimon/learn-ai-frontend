import { useState } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'
import { useSemanticSearch } from '../hooks/useSemanticSearch'
import { SearchResultCard } from '../components/SearchResultCard'

export function Component() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 500)
  const { data: results, isLoading, isError } = useSemanticSearch(debouncedQuery)

  return (
    <div className="p-4 lg:p-6">
      <h2 className="mb-6 text-xl font-semibold">语义搜索</h2>

      {/* Search input */}
      <div className="relative mx-auto max-w-2xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入自然语言查询，AI 将语义匹配相关笔记..."
          className="pl-10 text-base"
        />
      </div>

      {/* Results */}
      <div className="mx-auto mt-6 max-w-2xl">
        {!debouncedQuery.trim() ? (
          <div className="py-16 text-center text-muted-foreground">
            <Search className="mx-auto mb-4 h-12 w-12" />
            <p className="text-lg font-medium">搜索你的笔记</p>
            <p className="mt-1 text-sm">支持自然语言查询，基于语义匹配而非关键词</p>
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">搜索中...</span>
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-destructive">
            搜索失败，请稍后重试
          </div>
        ) : results && results.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              找到 {results.length} 个相关片段
            </p>
            {results.map((result, i) => (
              <SearchResultCard key={`${result.noteId}-${i}`} result={result} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-muted-foreground">
            未找到相关笔记
          </div>
        )}
      </div>
    </div>
  )
}
