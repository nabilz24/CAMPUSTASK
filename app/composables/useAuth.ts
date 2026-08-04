import type { AuthUser } from '~/utils/types'

export function useAuth() {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const loading = useState<boolean>('auth-loading', () => true)

  async function fetchMe() {
    try {
      const data = await useRequestFetch()<{ user: AuthUser | null }>('/api/auth/me')
      user.value = data.user
    } catch {
      user.value = null
    } finally {
      loading.value = false
    }
  }

  async function login(email: string, password: string) {
    const data = await $fetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    })
    user.value = data
  }

  async function register(name: string, email: string, password: string) {
    const data = await $fetch<AuthUser>('/api/auth/register', {
      method: 'POST',
      body: { name, email, password }
    })
    user.value = data
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      user.value = null
    }
  }

  async function updateProfile(payload: { name?: string; currentPassword?: string; newPassword?: string }) {
    const data = await $fetch<AuthUser>('/api/auth/me', {
      method: 'PATCH',
      body: payload
    })
    user.value = data
  }

  return { user, loading, fetchMe, login, register, logout, updateProfile }
}
