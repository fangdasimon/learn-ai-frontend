import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { chatApi } from '@/api/chat'

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: chatApi.getConversations,
  })
}

export function useMessages(conversationId: number | null) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      const msgs = await chatApi.getMessages(conversationId!)
      // 先按 createdAt 排序
      const sorted = [...msgs].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      )
      // 修正同一轮对话中 assistant 排在 user 前面的问题
      // （旧数据中 Promise.all 导致 user/assistant 几乎同时写入，时间戳差 <1s）
      for (let i = 0; i < sorted.length - 1; i++) {
        const curr = sorted[i]
        const next = sorted[i + 1]
        const gap = Math.abs(
          new Date(curr.createdAt).getTime() - new Date(next.createdAt).getTime(),
        )
        if (gap < 3000 && curr.role === 'assistant' && next.role === 'user') {
          sorted[i] = next
          sorted[i + 1] = curr
        }
      }
      return sorted
    },
    enabled: !!conversationId,
  })
}

export function useDeleteConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: chatApi.deleteConversation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}
