import { Link, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/hooks/useAuth'
import { LoginForm } from '../components/LoginForm'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function LoginPage() {
  const isAuthenticated = useAuthStore((s) => !!s.token)

  if (isAuthenticated) {
    return <Navigate to="/notes" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Smart Note AI</CardTitle>
          <CardDescription>登录你的账号</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            没有账号？{' '}
            <Link to="/register" className="text-primary underline">
              注册
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
