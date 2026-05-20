import sql from 'mssql'
import { buildSqlConfig, normalizeDatabaseName } from './dbConfig.js'

const pools = new Map()

export { sql }

export async function getPool(database) {
  const normalizedDatabase = normalizeDatabaseName(database)
  const existing = pools.get(normalizedDatabase)
  if (existing?.connected) return existing
  if (existing?.connecting) return existing.connect()

  const pool = new sql.ConnectionPool(buildSqlConfig(normalizedDatabase))
  pools.set(normalizedDatabase, pool)
  pool.on('error', () => pools.delete(normalizedDatabase))
  await pool.connect()
  return pool
}

export async function closePools() {
  await Promise.allSettled([...pools.values()].map((pool) => pool.close()))
  pools.clear()
}
