// 后端统一响应格式
export interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

// 分页
export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export interface PageOptions {
  page?: number
  limit?: number
  orderBy?: string
  order?: 'asc' | 'desc'
  keyword?: string
}

// 用户
export interface User {
  id: number
  email: string
  name: string
}

export interface LoginResponse {
  access_token: string
  user: User
}

// 笔记
export interface Note {
  id: number
  title: string
  content: string
  summary: string | null
  tags: Tag[]
  createdAt: string
  updatedAt: string
}

export interface Tag {
  id: number
  name: string
}

// 对话
export interface Conversation {
  id: number
  title: string
  createdAt: string
  updatedAt: string
}

export interface ChatMessage {
  id: number
  conversationId: number
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

// 搜索结果
export interface SearchResult {
  content: string
  noteId: number
  noteTitle: string
  similarity: number
}
