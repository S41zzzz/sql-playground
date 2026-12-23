import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import { openSeededDatabase } from '../../src/engine/database'

let sqlModule: SqlJsStatic | null = null

export async function loadSql(): Promise<SqlJsStatic> {
  if (!sqlModule) {
    sqlModule = await initSqlJs()
  }
  return sqlModule
}

export async function openTestDatabase(): Promise<Database> {
  const SQL = await loadSql()
  return openSeededDatabase(SQL)
}
