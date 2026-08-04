export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = getRouterParam(event, 'id')

  const prisma = await getPrisma(event)
  const existing = await prisma.course.findFirst({
    where: { id, userId: user.id }
  })
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Mata kuliah tidak ditemukan' })
  }

  await prisma.course.delete({ where: { id } })

  return { success: true }
})
