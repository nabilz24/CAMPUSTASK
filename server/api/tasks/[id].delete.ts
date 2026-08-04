export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const id = getRouterParam(event, 'id')

  const prisma = await getPrisma(event)
  const existing = await prisma.task.findFirst({
    where: { id, userId: user.id }
  })
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Tugas tidak ditemukan' })
  }

  await prisma.task.delete({ where: { id } })

  return { success: true }
})
