/// <reference lib="webworker" />

import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import { openSeededDatabase } from './database'
import type { WorkerRequest, WorkerResponse } from './protocol'
import { CHECK_ROW_LIMIT, runSql } from './run'
import { readSchema } from './schema'

let SQL: SqlJsStatic | null = null
let practice: Database | null = null

function requireReady(): { SQL: SqlJsStatic; practice: Database } {
  if (!SQL || !practice) {
    throw new Error('The database is still starting.')
  }
  return { SQL, practice }
}

function reply(message: WorkerResponse): void {
  self.postMessage(message)
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const request = event.data
  try {
    if (request.type === 'init') {
      SQL = await initSqlJs({
        locateFile: () => request.wasmUrl,
      })
      practice = openSeededDatabase(SQL)
      reply({ id: request.id, ok: true, type: 'ready' })
      return
    }

    const ready = requireReady()

    if (request.type === 'reset') {
      ready.practice.close()
      practice = openSeededDatabase(ready.SQL)
      reply({ id: request.id, ok: true, type: 'reset' })
      return
    }

    if (request.type === 'schema') {
      reply({ id: request.id, ok: true, type: 'schema', schema: readSchema(ready.practice) })
      return
    }

    if (request.type === 'query') {
      if (request.target === 'practice') {
        const outcome = runSql(ready.practice, request.sql, { maxRows: request.maxRows })
        reply({ id: request.id, ok: true, type: 'query', outcome })
        return
      }

      const fresh = openSeededDatabase(ready.SQL)
      try {
        const outcome = runSql(fresh, request.sql, { maxRows: request.maxRows || CHECK_ROW_LIMIT })
        reply({ id: request.id, ok: true, type: 'query', outcome })
      } finally {
        fresh.close()
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The database worker failed.'
    reply({ id: request.id, ok: false, error: message })
  }
}
