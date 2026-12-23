import { useState } from 'react'
import type { SchemaInfo } from '../engine/types'
import { DATABASE_TITLE } from '../engine/seed'

type SchemaViewerProps = {
  schema: SchemaInfo | null
}

export function SchemaViewer({ schema }: SchemaViewerProps) {
  const [openTable, setOpenTable] = useState<string | null>('stations')

  if (!schema) {
    return <p className="muted">Loading schema…</p>
  }

  return (
    <div className="schema">
      <p className="schema-intro">
        {DATABASE_TITLE} is a fictional sample database. Open a table to see its columns, types, and keys. A foreign key is shown on the column that points to another table.
      </p>
      <ul className="schema-list">
        {schema.tables.map((table) => {
          const expanded = openTable === table.name
          const panelId = `schema-${table.name}`
          return (
            <li key={table.name}>
              <button
                type="button"
                className="schema-toggle"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpenTable(expanded ? null : table.name)}
              >
                <span>{table.name}</span>
                <span className="muted">{table.rowCount} rows</span>
              </button>
              {expanded ? (
                <div id={panelId} className="schema-panel">
                  <table>
                    <caption className="sr-only">{table.name} columns</caption>
                    <thead>
                      <tr>
                        <th scope="col">Column</th>
                        <th scope="col">Type</th>
                        <th scope="col">Keys</th>
                      </tr>
                    </thead>
                    <tbody>
                      {table.columns.map((column) => {
                        const foreign = table.foreignKeys.find((key) => key.fromColumn === column.name)
                        const flags = [
                          column.primaryKey ? 'primary key' : null,
                          foreign ? `references ${foreign.toTable}.${foreign.toColumn}` : null,
                          column.primaryKey || column.notNull ? 'required' : 'nullable',
                        ].filter(Boolean)
                        return (
                          <tr key={column.name}>
                            <th scope="row">{column.name}</th>
                            <td>{column.type}</td>
                            <td>{flags.join(', ')}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
