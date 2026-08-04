import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Nama mata kuliah wajib diisi').optional(),
  code: z.string().optional().nullable(),
  lecturer: z.string().optional().nullable(),
  credits: z.coerce.number().int().min(0).max(24).optional(),
  semester: z.string().optional().nullable(),
  color: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0].message
    })
  }

  const prisma = await getPrisma(event)
  const existing = await prisma.course.findFirst({
    where: { id, userId: user.id }
  })
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Mata kuliah tidak ditemukan' })
  }

  const course = await prisma.course.update({
    where: { id },
    data: parsed.data
  })

  return course
})
