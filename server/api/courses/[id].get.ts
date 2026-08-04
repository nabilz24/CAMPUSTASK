export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = getRouterParam(event, 'id')

  const prisma = await getPrisma(event)
  const course = await prisma.course.findFirst({
    where: { id, userId: user.id },
    include: { tasks: { orderBy: { createdAt: 'desc' } } }
  })

  if (!course) {
    throw createError({ statusCode: 404, message: 'Mata kuliah tidak ditemukan' })
  }

  return course
})
