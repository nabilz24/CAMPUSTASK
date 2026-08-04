import { z } from 'zod'
import bcrypt from 'bcryptjs'

const schema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 karakter').optional(),
    currentPassword: z.string().min(1, 'Password saat ini wajib diisi').optional(),
    newPassword: z.string().min(6, 'Password baru minimal 6 karakter').optional()
  })
  .refine((d) => (d.newPassword ? !!d.currentPassword : true), {
    message: 'Password saat ini wajib diisi untuk mengganti password',
    path: ['currentPassword']
  })

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const body = await readBody(event)
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0].message
    })
  }

  const { name, currentPassword, newPassword } = parsed.data

  const prisma = await getPrisma(event)
  const data: { name?: string; passwordHash?: string } = {}

  if (name !== undefined) {
    data.name = name
  }

  if (newPassword) {
    const dbUser = await prisma.user.findUnique({ where: { id: user.id } })
    if (!dbUser) {
      throw createError({ statusCode: 404, message: 'Pengguna tidak ditemukan' })
    }
    const valid = await bcrypt.compare(currentPassword!, dbUser.passwordHash)
    if (!valid) {
      throw createError({ statusCode: 400, message: 'Password saat ini salah' })
    }
    data.passwordHash = await bcrypt.hash(newPassword, 10)
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data,
    select: { id: true, name: true, email: true }
  })

  return updated
})