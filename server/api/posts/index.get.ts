import { desc, eq } from 'drizzle-orm'

import { posts } from '../../database/schema'

export default defineEventHandler(async () => {
  const db = useDb()

  return db.select({
    id: posts.id,
    slug: posts.slug,
    title: posts.title,
    description: posts.description,
    date: posts.date,
    draft: posts.draft,
    minRead: posts.minRead,
    author: posts.author,
  })
    .from(posts)
    .where(eq(posts.draft, false))
    .orderBy(desc(posts.date))
})
