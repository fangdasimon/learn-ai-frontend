import { Link, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/hooks/useAuth'
import { RegisterForm } from '../components/RegisterForm'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function RegisterPage() {
  const isAuthenticated = useAuthStore((s) => !!s.token)

  if (isAuthenticated) {
    return <Navigate to="/notes" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Smart Note AI</CardTitle>
          <CardDescription>创建新账号</CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            已有账号？{' '}
            <Link to="/login" className="text-primary underline">
              登录
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
