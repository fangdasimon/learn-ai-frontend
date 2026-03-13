import { useState, useCallback, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChatSidebar } from '../components/ChatSidebar'
import { ChatWindow } from '../components/ChatWindow'
import { useConversations, useMessages, useDeleteConversation } from '../hooks/useConversations'
import { useChat } from '../hooks/useChat'
import { cn } from '@/lib/utils'

export function Component() {
  const [activeConvId, setActiveConvId] = useState<number | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // Track whether conversation switch was user-initiated (sidebar click)
  const userSwitchedRef = useRef(false)

  const { data: conversations = [], isLoading: convLoading } = useConversations()
  const { data: historyMessages } = useMessages(activeConvId)
  const deleteMutation = useDeleteConversation()

  const handleConversationCreated = useCallback((id: number) => {
    // Stream-initiated: don't load history (we're building messages locally)
    userSwitchedRef.current = false
    setActiveConvId(id)
  }, [])

  const { messages, streamingContent, isStreaming, sendMessage, loadMessages } = useChat({
    conversationId: activeConvId,
    onConversationCreated: handleConversationCreated,
  })

  // Only load history when user explicitly switches conversations
  useEffect(() => {
    if (historyMessages && userSwitchedRef.current) {
      loadMessages(historyMessages)
      userSwitchedRef.current = false
    }
  }, [historyMessages, loadMessages])

  const handleSelectConversation = (id: number) => {
    userSwitchedRef.current = true
    setActiveConvId(id)
    setSidebarOpen(false)
  }

  const handleNewConversation = () => {
    userSwitchedRef.current = false
    setActiveConvId(null)
    loadMessages([])
    setSidebarOpen(false)
  }

  const handleDeleteConversation = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        if (activeConvId === id) {
          setActiveConvId(null)
          loadMessages([])
        }
        toast.success('对话已删除')
      },
      onError: () => toast.error('删除失败'),
    })
  }

  return (
    <div className="flex h-full">
      {/* Mobile sidebar toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-2 top-16 z-30 lg:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:!hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'w-64 shrink-0 max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 max-lg:bg-background max-lg:transition-transform',
          sidebarOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full',
        )}
      >
        <ChatSidebar
          conversations={conversations}
          activeId={activeConvId}
          isLoading={convLoading}
          onSelect={handleSelectConversation}
          onNew={handleNewConversation}
          onDelete={handleDeleteConversation}
        />
      </div>

      {/* Chat window */}
      <div className="flex-1 min-w-0">
        <ChatWindow
          messages={messages}
          streamingContent={streamingContent}
          isStreaming={isStreaming}
          onSend={sendMessage}
        />
      </div>
    </div>
  )
}
