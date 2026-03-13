import apiClient from './client'
import type { LoginResponse, User } from './types'

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<never, LoginResponse>('/auth/login', { email, password }),

  register: (data: { email: string; password: string; name?: string }) =>
    apiClient.post<never, User>('/auth/register', data),
}
