import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'

import { posts } from '../database/schema'
import { isAdmin } from './session'

export async function findVisiblePost(event: H3Event, slug: string) {
  const db = useDb()

  const [post] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1)

  if (!post || (post.draft && !isAdmin(event))) {
    throw createError({ statusCode: 404, statusMessage: 'Post não encontrado' })
  }

  return post
}

const VISITOR_ID_PATTERN = /^[\w-]{16,64}$/

export function parseVisitorId(value: unknown): string {
  if (typeof value !== 'string' || !VISITOR_ID_PATTERN.test(value)) {
    throw createError({ statusCode: 400, statusMessage: 'visitorId inválido' })
  }
  return value
}
