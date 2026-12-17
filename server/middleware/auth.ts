export default defineEventHandler((event) => {
  if (!event.path.startsWith('/api/admin'))
    return

  if (!isAdmin(event)) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
})
