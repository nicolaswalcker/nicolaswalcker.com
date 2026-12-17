export default defineNuxtRouteMiddleware(async (to) => {
  const me = await $fetch<{ authenticated: boolean }>('/api/auth/me').catch(() => ({ authenticated: false }))

  if (!me.authenticated) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
