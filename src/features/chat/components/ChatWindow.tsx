import { useEffect, useRef } from 'react'
import { MessageSquare } from 'lucide-react'
import { ChatBubble } from './ChatBubble'
import { ChatInput } from './ChatInput'
import type { ChatMessage } from '@/api/types'

interface ChatWindowProps {
  messages: ChatMessage[]
  streamingContent: string
  isStreaming: boolean
  onSend: (message: string) => void
}

export function ChatWindow({ messages, streamingContent, isStreaming, onSend }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  const isEmpty = messages.length === 0 && !streamingContent && !isStreaming

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
            <MessageSquare className="mb-4 h-12 w-12" />
            <p className="text-lg font-medium">开始一段对话</p>
            <p className="mt-1 text-sm">输入你的问题，AI 将基于你的笔记内容回答</p>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-4 p-4">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} role={msg.role} content={msg.content} />
            ))}
            {isStreaming && (
              <ChatBubble role="assistant" content={streamingContent} isStreaming />
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <ChatInput onSend={onSend} disabled={isStreaming} />
    </div>
  )
}
