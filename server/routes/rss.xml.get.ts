import { desc, eq } from 'drizzle-orm'

import { posts } from '../database/schema'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const db = useDb()

  const docs = await db.select({
    title: posts.title,
    slug: posts.slug,
    date: posts.date,
    description: posts.description,
  })
    .from(posts)
    .where(eq(posts.draft, false))
    .orderBy(desc(posts.date))

  const feedString = `<?xml version="1.0" encoding="UTF-8" ?>
    <rss version="2.0">
      <channel>
        <title>Nicolas Walcker</title>
        <link>${config.public.siteUrl}</link>
        <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
        ${docs.map((doc) => {
          const link = `${config.public.siteUrl}/posts/${doc.slug}`

          return `<item>
              <title><![CDATA[${doc.title}]]></title>
              <link>${link}</link>
              <guid>${link}</guid>
              <pubDate>${new Date(doc.date).toUTCString()}</pubDate>
              <description><![CDATA[${doc.description}]]></description>
            </item>`
        }).join('')}
      </channel>
    </rss>`

  setResponseHeader(event, 'Content-Type', 'application/xml')

  return feedString
})
