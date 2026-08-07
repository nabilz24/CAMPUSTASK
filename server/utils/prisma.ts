import { PrismaClient } from '../../generated/prisma/client'
import type { D1Database } from '@cloudflare/workers-types'
import type { H3Event } from 'h3'

interface CloudflareContext {
  cloudflare?: { env?: { DB?: D1Database } }
}

let localClient: PrismaClient | null = null
const d1Clients = new WeakMap<object, PrismaClient>()

export async function getPrisma(event: H3Event): Promise<PrismaClient> {
  const cf = (event.context as unknown as CloudflareContext).cloudflare
  const db = cf?.env?.DB

  if (db) {
    let client = d1Clients.get(db)
    if (!client) {
      const { PrismaD1 } = await import('@prisma/adapter-d1')
      client = new PrismaClient({ adapter: new PrismaD1(db) })
      d1Clients.set(db, client)
    }
    return client
  }

  if (!localClient) {
    // Specifier non-literal agar adapter native (better-sqlite3) TIDAK di-bundle
    // ke worker Cloudflare — hanya dipakai saat dev lokal di Node.
    const pkg = ['@prisma', 'adapter-better-sqlite3'].join('/')
    const { PrismaBetterSQLite3 } = await import(pkg)
    localClient = new PrismaClient({
      adapter: new PrismaBetterSQLite3({ url: 'file:./prisma/dev.db' })
    })
  }
  return localClient
}
