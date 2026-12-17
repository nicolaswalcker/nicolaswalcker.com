import type { Client } from '@libsql/client'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'

import * as schema from './schema'

export type Database = ReturnType<typeof drizzle<typeof schema>>

export function createDatabase(url: string, authToken?: string): { db: Database, client: Client } {
  const client = createClient({ url, authToken })
  return {
    client,
    db: drizzle(client, { schema }),
  }
}
