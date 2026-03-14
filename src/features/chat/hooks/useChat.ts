import { useState, useCallback, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { streamChat } from '@/api/chat'
import type { ChatMessage } from '@/api/types'

interface UseChatOptions {
  conversationId: number | null
  onConversationCreated: (id: number) => void
}

export function useChat({ conversationId, onConversationCreated }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [streamingContent, setStreamingContent] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const streamingRef = useRef(false)
  const queryClient = useQueryClient()

  const loadMessages = useCallback((msgs: ChatMessage[]) => {
    setMessages(msgs)
  }, [])

  const sendMessage = useCallback(async (question: string) => {
    if (streamingRef.current) return
    streamingRef.current = true

    const userMsg: ChatMessage = {
      id: Date.now(),
      conversationId: conversationId || 0,
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setStreamingContent('')
    setIsStreaming(true)

    let fullContent = ''
    let activeConvId = conversationId

    try {
      for await (const event of streamChat(question, conversationId ?? undefined)) {
        if (event.type === 'meta') {
          activeConvId = event.conversationId
          onConversationCreated(event.conversationId)
        } else if (event.type === 'error') {
          // 后端返回的结构化错误
          const errorMsg: ChatMessage = {
            id: Date.now() + 1,
            conversationId: activeConvId || 0,
            role: 'assistant',
            content: `${event.message}`,
            createdAt: new Date().toISOString(),
          }
          setMessages((prev) => [...prev, errorMsg])
          setStreamingContent('')
        } else {
          fullContent += event.content
          setStreamingContent(fullContent)
        }
      }

      if (fullContent) {
        const assistantMsg: ChatMessage = {
          id: Date.now() + 1,
          conversationId: activeConvId || 0,
          role: 'assistant',
          content: fullContent,
          createdAt: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, assistantMsg])
        setStreamingContent('')
      }

      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      // 刷新该会话的消息缓存，切换回来时能从后端拿到最新数据
      if (activeConvId) {
        queryClient.invalidateQueries({ queryKey: ['messages', activeConvId] })
      }
    } catch {
      const errorMsg: ChatMessage = {
        id: Date.now() + 1,
        conversationId: conversationId || 0,
        role: 'assistant',
        content: '抱歉，请求出错了，请稍后重试。',
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMsg])
      setStreamingContent('')
    } finally {
      setIsStreaming(false)
      streamingRef.current = false
    }
  }, [conversationId, onConversationCreated, queryClient])

  return {
    messages,
    streamingContent,
    isStreaming,
    sendMessage,
    loadMessages,
  }
}
