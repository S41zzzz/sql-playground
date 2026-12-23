export type SqlValue = string | number | null | Uint8Array

export type QueryOutcome =
  | {
      kind: 'rows'
      columns: string[]
      rows: SqlValue[][]
      truncated: boolean
      totalRows: number
      elapsedMs: number
    }
  | {
      kind: 'empty'
      columns: string[]
      elapsedMs: number
    }
  | {
      kind: 'statement'
      rowsModified: number
      elapsedMs: number
    }
  | {
      kind: 'error'
      message: string
    }

export type ColumnInfo = {
  name: string
  type: string
  notNull: boolean
  primaryKey: boolean
  defaultValue: string | null
}

export type ForeignKeyInfo = {
  fromColumn: string
  toTable: string
  toColumn: string
}

export type TableInfo = {
  name: string
  columns: ColumnInfo[]
  foreignKeys: ForeignKeyInfo[]
  rowCount: number
}

export type SchemaInfo = {
  tables: TableInfo[]
}

export type QueryTarget = 'practice' | 'fresh'
