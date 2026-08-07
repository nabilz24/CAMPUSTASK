import type { Prisma } from '../../generated/prisma/client'

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const query = getQuery(event)

  const prisma = await getPrisma(event)
  const where: Prisma.TaskWhereInput = { userId: user.id }

  if (typeof query.courseId === 'string' && query.courseId) {
    where.courseId = query.courseId
  }
  if (typeof query.status === 'string' && query.status) {
    where.status = query.status
  }
  if (typeof query.month === 'string' && /^\d{4}-\d{2}$/.test(query.month)) {
    const [year, month] = query.month.split('-').map(Number)
    where.dueDate = {
      gte: new Date(year, month - 1, 1),
      lt: new Date(year, month, 1)
    }
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      course: { select: { id: true, name: true, color: true } }
    },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'desc' }]
  })

  return tasks
})
