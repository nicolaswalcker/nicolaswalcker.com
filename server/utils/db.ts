import type { Database } from '../database/db'
import { createDatabase } from '../database/db'

let database: Database | undefined

export function useDb(): Database {
  if (database)
    return database

  const config = useRuntimeConfig()
  const url = config.turso?.url || 'file:.data/local.db'
  const authToken = config.turso?.authToken || undefined

  database = createDatabase(url, authToken).db
  return database
}
