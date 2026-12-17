import type { Database } from '../server/database/db'
import { existsSync } from 'node:fs'

import process, { loadEnvFile } from 'node:process'
import { createDatabase } from '../server/database/db'

if (existsSync('.env'))
  loadEnvFile('.env')

export function getDatabaseFromEnv(): Database {
  const url = process.env.NUXT_TURSO_DB_URL || 'file:.data/local.db'
  const authToken = process.env.NUXT_TURSO_DB_TOKEN || undefined
  return createDatabase(url, authToken).db
}
