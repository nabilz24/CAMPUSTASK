import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Nama mata kuliah wajib diisi'),
  code: z.string().optional().nullable(),
  lecturer: z.string().optional().nullable(),
  credits: z.coerce.number().int().min(0).max(24).default(3),
  semester: z.string().optional().nullable(),
  color: z.string().default('primary')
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

  const prisma = await getPrisma(event)
  const course = await prisma.course.create({
    data: { userId: user.id, ...parsed.data }
  })

  return course
})
