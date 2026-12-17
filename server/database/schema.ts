import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  content: text('content').notNull(),
  date: text('date').notNull(),
  draft: integer('draft', { mode: 'boolean' }).notNull().default(true),
  author: text('author'),
  minRead: integer('min_read').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
})

export const postLikes = sqliteTable('post_likes', {
  id: text('id').primaryKey(),
  postId: text('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
  visitorId: text('visitor_id').notNull(),
  createdAt: text('created_at').notNull(),
}, table => [
  uniqueIndex('post_likes_post_visitor_unique').on(table.postId, table.visitorId),
])

export type Post = typeof posts.$inferSelect
export type NewPost = typeof posts.$inferInsert
