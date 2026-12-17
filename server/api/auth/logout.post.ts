import { SESSION_COOKIE } from '../../utils/session'

export default defineEventHandler((event) => {
  deleteCookie(event, SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
  return { ok: true }
})
