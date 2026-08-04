import { z } from 'zod'

const schema = z.object({
  courseId: z.string().min(1, 'Mata kuliah wajib dipilih'),
  title: z.string().min(1, 'Judul tugas wajib diisi'),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  status: z.enum(['pending', 'in_progress', 'done']).default('pending'),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  score: z.number().min(0, 'Nilai minimal 0').max(100, 'Nilai maksimal 100').optional().nullable()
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

  const { courseId, ...data } = parsed.data

  const prisma = await getPrisma(event)
  const course = await prisma.course.findFirst({
    where: { id: courseId, userId: user.id }
  })
  if (!course) {
    throw createError({ statusCode: 404, message: 'Mata kuliah tidak ditemukan' })
  }

  const task = await prisma.task.create({
    data: {
      userId: user.id,
      courseId,
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : null
    }
  })

  return task
})
