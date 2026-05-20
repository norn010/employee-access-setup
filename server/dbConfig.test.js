import assert from 'node:assert/strict'
import test from 'node:test'
import { buildSqlConfig, normalizeDatabaseName } from './dbConfig.js'

test('normalizeDatabaseName only allows configured OMODA and GWM databases', () => {
  assert.equal(normalizeDatabaseName('OMODA'), 'OMODA')
  assert.equal(normalizeDatabaseName('gwm'), 'GWM')
  assert.throws(() => normalizeDatabaseName('master'), /Unsupported database/)
})

test('buildSqlConfig uses SQL Server connection options required by the local server', () => {
  const config = buildSqlConfig('GWM', {
    SQL_SERVER: 'LOCALHOST',
    SQL_USER: 'sa',
    SQL_PASSWORD: 'secret',
    SQL_PORT: '',
  })

  assert.equal(config.server, 'LOCALHOST')
  assert.equal(config.database, 'GWM')
  assert.equal(config.user, 'sa')
  assert.equal(config.password, 'secret')
  assert.equal(config.options.encrypt, true)
  assert.equal(config.options.trustServerCertificate, true)
  assert.equal(config.pool.max, 1)
})
