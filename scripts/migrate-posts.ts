import { randomUUID } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import process, { loadEnvFile } from 'node:process'

import matter from 'gray-matter'

import { posts } from '../server/database/schema'
import { getDatabaseFromEnv } from './database'

if (existsSync('.env'))
  loadEnvFile('.env')

const POSTS_DIR = 'scripts/migration/posts'
const SKIP_FILES = ['template.md']

function parseDate(raw: string): string {
  const value = raw.trim()

  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value).toISOString()
  }

  const match = value.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/)
  if (match) {
    const a = Number(match[1])
    const b = Number(match[2])
    const year = Number(match[3])

    const isMonthDay = b > 12
    const day = isMonthDay ? b : a
    const month = isMonthDay ? a : b

    return new Date(Date.UTC(year, month - 1, day)).toISOString()
  }

  const fallback = new Date(value)
  if (!Number.isNaN(fallback.getTime()))
    return fallback.toISOString()

  throw new Error(`Formato de data não reconhecido: ${raw}`)
}

function convertMdcToContainer(markdown: string): string {
  return markdown
    .replace(/^::highlight\s*$/gm, ':::highlight')
    .replace(/^::\s*$/gm, ':::')
}

const files = readdirSync(POSTS_DIR).filter(file => file.endsWith('.md') && !SKIP_FILES.includes(file))
if (!files.length) {
  console.log('Nenhum arquivo .md encontrado em', POSTS_DIR)
  process.exit(0)
}

const db = getDatabaseFromEnv()
const now = new Date().toISOString()

for (const file of files) {
  const raw = readFileSync(`${POSTS_DIR}/${file}`, 'utf-8')
  const { data: frontmatter, content } = matter(raw)

  const slug = file.replace(/\.md$/, '')
  const body = convertMdcToContainer(content.trimEnd())

  const words = body.split(/\s+/).filter(Boolean).length
  const minRead = Math.max(1, Math.ceil(words / 200))

  const row = {
    id: randomUUID(),
    slug,
    title: String(frontmatter.title ?? slug),
    description: String(frontmatter.description ?? ''),
    content: body,
    date: parseDate(String(frontmatter.date)),
    draft: frontmatter.draft === true || frontmatter.draft === 'true',
    author: frontmatter.author
      ? String(frontmatter.author)
      : null,
    minRead,
    createdAt: now,
    updatedAt: now,
  }

  await db.insert(posts).values(row).onConflictDoUpdate({
    target: posts.slug,
    set: {
      title: row.title,
      description: row.description,
      content: row.content,
      date: row.date,
      draft: row.draft,
      author: row.author,
      minRead: row.minRead,
      updatedAt: now,
    },
  })

  console.log(`Migrado: ${slug} (draft: ${row.draft}, minRead: ${minRead})`)
}

console.log(`\n${files.length} posts migrados.`)
