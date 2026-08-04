export default defineEventHandler(async (event) => {
  const user = requireUser(event)

  const prisma = await getPrisma(event)
  const courses = await prisma.course.findMany({
    where: { userId: user.id },
    include: {
      _count: { select: { tasks: true } },
      tasks: { select: { status: true, score: true } }
    },
    orderBy: { createdAt: 'desc' }
  })

  return courses
})
