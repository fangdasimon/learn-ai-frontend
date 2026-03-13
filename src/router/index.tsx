import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'

// 懒加载受保护的页面
import { AppLayout } from '@/components/layout/AppLayout'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/notes" replace /> },
          {
            path: 'notes',
            lazy: () => import('@/features/notes/pages/NotesListPage'),
          },
          {
            path: 'notes/new',
            lazy: () => import('@/features/notes/pages/NoteEditorPage'),
          },
          {
            path: 'notes/:id',
            lazy: () => import('@/features/notes/pages/NoteViewPage'),
          },
          {
            path: 'notes/:id/edit',
            lazy: () => import('@/features/notes/pages/NoteEditorPage'),
          },
          {
            path: 'chat',
            lazy: () => import('@/features/chat/pages/ChatPage'),
          },
          {
            path: 'search',
            lazy: () => import('@/features/search/pages/SearchPage'),
          },
        ],
      },
    ],
  },
], { basename })
