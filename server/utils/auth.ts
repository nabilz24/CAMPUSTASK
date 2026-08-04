import type { H3Event } from 'h3'

export interface AuthUser {
  id: string
  name: string
  email: string
}

declare module 'h3' {
  interface H3EventContext {
    user: AuthUser | null
  }
}

export function requireUser(event: H3Event): AuthUser {
  const user = event.context.user
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Silakan login terlebih dahulu'
    })
  }
  return user
}
