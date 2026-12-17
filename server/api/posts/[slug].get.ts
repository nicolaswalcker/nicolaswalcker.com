import { renderMarkdown } from '../../utils/markdown'
import { findVisiblePost } from '../../utils/posts'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug é obrigatório' })
  }

  const post = await findVisiblePost(event, slug)

  return {
    ...post,
    html: renderMarkdown(post.content),
  }
})
