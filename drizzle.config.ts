import process from 'node:process'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'turso',
  schema: './server/database/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.NUXT_TURSO_DB_URL || 'file:.data/local.db',
    authToken: process.env.NUXT_TURSO_DB_TOKEN,
  },
})
