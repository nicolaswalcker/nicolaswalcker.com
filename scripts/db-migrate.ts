import { existsSync } from 'node:fs'
import process, { loadEnvFile } from 'node:process'

import { migrate } from 'drizzle-orm/libsql/migrator'

import { createDatabase } from '../server/database/db'

if (existsSync('.env'))
  loadEnvFile('.env')

const url = process.env.NUXT_TURSO_DB_URL || 'file:.data/local.db'
const authToken = process.env.NUXT_TURSO_DB_TOKEN || undefined

const { db, client } = createDatabase(url, authToken)

console.log(`Applying migrations to ${url.startsWith('file:')
  ? url
  : 'remote database'}...`)
await migrate(db, { migrationsFolder: './drizzle' })
console.log('Migrations applied.')

client.close()
