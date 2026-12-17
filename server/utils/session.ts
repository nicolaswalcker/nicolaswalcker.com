import type { H3Event } from 'h3'

import { Buffer } from 'node:buffer'
import { createHmac, timingSafeEqual } from 'node:crypto'

export const SESSION_COOKIE = 'nw_admin_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30

function getSecret(): string | undefined {
  return useRuntimeConfig().sessionPassword
}

function sign(payload: string): Buffer {
  return createHmac('sha256', getSecret() ?? '').update(payload).digest()
}

export function createSessionToken(): string {
  const payload = Buffer.from(JSON.stringify({
    sub: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  })).toString('base64url')
  const signature = sign(payload).toString('base64url')
  return `${payload}.${signature}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token)
    return false

  const [payload, signature] = token.split('.')
  if (!payload || !signature)
    return false

  const expected = sign(payload)
  const received = Buffer.from(signature, 'base64url')
  if (received.length !== expected.length || !timingSafeEqual(received, expected))
    return false

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return typeof data.exp === 'number' && data.exp > Date.now()
  }
  catch {
    return false
  }
}

export function isAdmin(event: H3Event): boolean {
  return verifySessionToken(getCookie(event, SESSION_COOKIE))
}
