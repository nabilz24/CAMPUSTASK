import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1, 'Judul tugas wajib diisi').optional(),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['pending', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  score: z.number().min(0, 'Nilai minimal 0').max(100, 'Nilai maksimal 100').optional().nullable(),
  courseId: z.string().optional()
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

  const { courseId, dueDate, ...rest } = parsed.data

  const prisma = await getPrisma(event)
  if (courseId) {
    const course = await prisma.course.findFirst({
      where: { id: courseId, userId: user.id }
    })
    if (!course) {
      throw createError({ statusCode: 404, message: 'Mata kuliah tidak ditemukan' })
    }
  }

  const existing = await prisma.task.findFirst({
    where: { id, userId: user.id }
  })
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Tugas tidak ditemukan' })
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...rest,
      ...(courseId ? { courseId } : {}),
      dueDate: dueDate ? new Date(dueDate) : null
    }
  })

  return task
})
