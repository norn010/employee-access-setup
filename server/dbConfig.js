export const ALLOWED_DATABASES = ['OMODA', 'GWM']

export function normalizeDatabaseName(database) {
  const normalized = String(database || '').trim().toUpperCase()
  if (!ALLOWED_DATABASES.includes(normalized)) {
    throw new Error(`Unsupported database: ${database}`)
  }
  return normalized
}

export function buildSqlConfig(database, env = process.env) {
  const normalizedDatabase = normalizeDatabaseName(database)
  const port = Number.parseInt(env.SQL_PORT || '', 10)

  return {
    server: env.SQL_SERVER || 'LOCALHOST',
    database: normalizedDatabase,
    user: env.SQL_USER || 'sa',
    password: env.SQL_PASSWORD || '',
    port: Number.isInteger(port) ? port : undefined,
    connectionTimeout: Number(env.SQL_CONNECTION_TIMEOUT_MS || 30000),
    requestTimeout: Number(env.SQL_COMMAND_TIMEOUT_MS || 0),
    pool: {
      max: Number(env.SQL_POOL_MAX || 1),
      min: 0,
      idleTimeoutMillis: 30000,
    },
    options: {
      encrypt: true,
      trustServerCertificate: true,
      appName: 'employee-access-setup',
      enableArithAbort: true,
    },
  }
}
