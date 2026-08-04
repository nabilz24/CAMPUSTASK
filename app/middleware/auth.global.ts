export default defineNuxtRouteMiddleware(async (to) => {
  const { user, loading, fetchMe } = useAuth()

  if (loading.value) {
    await fetchMe()
  }

  const publicPaths = ['/login', '/register', '/']

  if (!user.value && !publicPaths.includes(to.path)) {
    return navigateTo('/login')
  }
  if (user.value && (to.path === '/login' || to.path === '/register')) {
    return navigateTo('/dashboard')
  }
})
