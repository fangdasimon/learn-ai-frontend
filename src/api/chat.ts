import apiClient from './client'
import type { Conversation, ChatMessage } from './types'

export const chatApi = {
  getConversations: () =>
    apiClient.get<never, Conversation[]>('/notes/conversations'),

  getMessages: (conversationId: number) =>
    apiClient.get<never, ChatMessage[]>(`/notes/conversations/${conversationId}`),

  deleteConversation: (conversationId: number) =>
    apiClient.delete(`/notes/conversations/${conversationId}`),
}

/**
 * SSE 流式对话（POST /notes/chat 使用 @Sse 装饰器）
 * 浏览器 EventSource 仅支持 GET，所以用 Fetch + ReadableStream
 */
export interface StreamError {
  type: 'error'
  error: string
  message: string
}

export async function* streamChat(
  question: string,
  conversationId?: number,
): AsyncGenerator<
  | { type: 'meta'; conversationId: number }
  | { type: 'text'; content: string }
  | StreamError
> {
  const authStorage = localStorage.getItem('auth-storage')
  let token = ''
  if (authStorage) {
    try {
      const { state } = JSON.parse(authStorage)
      token = state?.token || ''
    } catch {
      // ignore
    }
  }

  const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'
  const response = await fetch(`${baseURL}/notes/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ question, conversationId }),
  })

  if (!response.ok) {
    throw new Error(`Chat request failed: ${response.status}`)
  }

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()

  let buffer = ''
  let streamDone = false

  while (!streamDone) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })

    // 解析 SSE "data: ..." 行
    const lines = buffer.split('\n')
    buffer = lines.pop() || '' // 最后一行可能不完整，保留

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue

      const data = trimmed.slice(5).trim()
      if (!data) continue

      // NestJS @Sse() 装饰器将每条消息包装为 {"data":"..."} 格式
      // 需要先解包外层 JSON，再处理内层数据
      let innerData: string
      try {
        const wrapper = JSON.parse(data)
        innerData = wrapper.data
      } catch {
        // 如果外层不是 JSON，直接使用原始数据
        innerData = data
      }

      if (!innerData) continue

      // 检测流结束标记
      if (innerData === '[DONE]') {
        streamDone = true
        break
      }

      // 尝试解析 JSON 消息（元数据或错误）
      try {
        const parsed = JSON.parse(innerData)
        if (parsed.conversationId !== undefined) {
          yield { type: 'meta', conversationId: parsed.conversationId }
          continue
        }
        if (parsed.error) {
          yield { type: 'error', error: parsed.error, message: parsed.message || '未知错误' }
          continue
        }
      } catch {
        // 不是 JSON，是纯文本块
      }

      yield { type: 'text', content: innerData }
    }
  }

  // 确保关闭 reader，释放连接
  reader.cancel().catch(() => {})
}
