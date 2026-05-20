import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { ALLOWED_DATABASES, normalizeDatabaseName } from './dbConfig.js'
import { closePools } from './db.js'
import {
  addMissingRight,
  copyRightsFromDepartment,
  deleteOfficer,
  getBootstrap,
  listRights,
  listUsers,
  saveOfficer,
  saveUser,
  updateRight,
} from './repositories.js'

dotenv.config({ path: '.env.local' })
dotenv.config()

const app = express()
const port = Number(process.env.API_PORT || 5174)

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173' }))
app.use(express.json({ limit: '1mb' }))

function databaseParam(req, _res, next, database) {
  try {
    req.database = normalizeDatabaseName(database)
    next()
  } catch (error) {
    next(error)
  }
}

app.param('database', databaseParam)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, databases: ALLOWED_DATABASES })
})

app.get('/api/:database/bootstrap', async (req, res, next) => {
  try {
    res.json(await getBootstrap(req.database))
  } catch (error) {
    next(error)
  }
})

app.get('/api/:database/users', async (req, res, next) => {
  try {
    res.json(await listUsers(req.database, req.query.search || ''))
  } catch (error) {
    next(error)
  }
})

app.post('/api/:database/officers', async (req, res, next) => {
  try {
    await saveOfficer(req.database, req.body)
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

app.delete('/api/:database/officers/:code', async (req, res, next) => {
  try {
    await deleteOfficer(req.database, req.params.code)
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

app.post('/api/:database/users', async (req, res, next) => {
  try {
    await saveUser(req.database, req.body)
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

app.get('/api/:database/rights/:userId', async (req, res, next) => {
  try {
    res.json(await listRights(req.database, req.params.userId))
  } catch (error) {
    next(error)
  }
})

app.post('/api/:database/rights/:userId/copy-department', async (req, res, next) => {
  try {
    await copyRightsFromDepartment(req.database, req.params.userId, req.body.depCode)
    res.json(await listRights(req.database, req.params.userId))
  } catch (error) {
    next(error)
  }
})

app.post('/api/:database/rights/:userId/add-missing', async (req, res, next) => {
  try {
    await addMissingRight(req.database, req.params.userId)
    res.json(await listRights(req.database, req.params.userId))
  } catch (error) {
    next(error)
  }
})

app.patch('/api/:database/rights/:userId/:systemCode/:menuCode', async (req, res, next) => {
  try {
    await updateRight(
      req.database,
      req.params.userId,
      req.params.systemCode,
      req.params.menuCode,
      req.body,
    )
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

app.use((error, req, res, next) => {
  void req
  void next
  res.status(error.statusCode || 500).json({
    error: error.message || 'Unexpected server error',
  })
})

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`API listening on http://127.0.0.1:${port}`)
})

async function shutdown() {
  await closePools()
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
