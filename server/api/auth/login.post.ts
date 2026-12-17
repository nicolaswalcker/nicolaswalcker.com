import { Buffer } from 'node:buffer'
import { createHash, timingSafeEqual } from 'node:crypto'

import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: string }>(event).catch(() => undefined)
  const config = useRuntimeConfig()

  const password = typeof body?.password === 'string'
    ? body.password
    : ''
  const hash = createHash('sha256').update(password).digest('hex')
  const expected = (config.adminPassword ?? '').trim().toLowerCase()

  const isValid = /^[a-f0-9]{64}$/.test(expected)
    && timingSafeEqual(Buffer.from(hash), Buffer.from(expected))

  if (!isValid) {
    throw createError({ statusCode: 401, statusMessage: 'Senha incorreta' })
  }

  setCookie(event, SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: (config.public.siteUrl ?? '').startsWith('https'),
    maxAge: SESSION_TTL_SECONDS,
    path: '/',
  })

  return { ok: true }
})
