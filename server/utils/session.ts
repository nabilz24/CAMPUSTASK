import { randomBytes } from 'node:crypto'
import { getCookie, setCookie, deleteCookie, type H3Event } from 'h3'
import { getPrisma } from './prisma'

const SESSION_COOKIE = 'campustask_session'
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7 // 7 hari

export async function createSession(event: H3Event, userId: string) {
  const prisma = await getPrisma(event)
  const token = randomBytes(32).toString('hex')
  return prisma.session.create({
    data: {
      token,
      userId,
      expiresAt: new Date(Date.now() + SESSION_DURATION_SECONDS * 1000)
    }
  })
}

export function setSessionCookie(event: H3Event, token: string) {
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
    secure: process.env.NODE_ENV === 'production'
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

export async function getSessionUser(event: H3Event) {
  const prisma = await getPrisma(event)
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: { select: { id: true, name: true, email: true } } }
  })

  if (!session) return null

  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } })
    return null
  }

  return session.user
}

export async function destroySession(event: H3Event) {
  const prisma = await getPrisma(event)
  const token = getCookie(event, SESSION_COOKIE)
  if (token) {
    await prisma.session.deleteMany({ where: { token } })
  }
  clearSessionCookie(event)
}
