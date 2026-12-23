import type { QueryOutcome, SqlValue } from '../engine/types'

type ResultsTableProps = {
  outcome: QueryOutcome | null
  busy: boolean
}

function formatCell(value: SqlValue): { text: string; kind: 'null' | 'blob' | 'value' } {
  if (value === null) return { text: 'NULL', kind: 'null' }
  if (value instanceof Uint8Array) return { text: `BLOB (${value.length} bytes)`, kind: 'blob' }
  return { text: String(value), kind: 'value' }
}

export function ResultsTable({ outcome, busy }: ResultsTableProps) {
  if (busy) {
    return <p className="results-status">Running query…</p>
  }

  if (!outcome) {
    return <p className="results-status">Run a query to see its result here.</p>
  }

  if (outcome.kind === 'error') {
    return (
      <p className="results-status results-error" role="alert">
        {outcome.message}
      </p>
    )
  }

  if (outcome.kind === 'statement') {
    const changed =
      outcome.rowsModified === 1 ? '1 row changed' : `${outcome.rowsModified} rows changed`
    return (
      <p className="results-status">
        Statement executed. It returned no result table. {changed}. Finished in {outcome.elapsedMs} ms.
      </p>
    )
  }

  if (outcome.kind === 'empty') {
    return (
      <div className="table-wrap">
        <p className="results-status">
          The query returned no rows. Columns: {outcome.columns.join(', ') || 'none'}. Finished in{' '}
          {outcome.elapsedMs} ms.
        </p>
        <table>
          <caption className="sr-only">Empty query result</caption>
          <thead>
            <tr>
              {outcome.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={Math.max(outcome.columns.length, 1)}>No rows</td>
            </tr>
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <p className="results-status">
        {outcome.truncated
          ? `Showing the first ${outcome.rows.length} of ${outcome.totalRows} rows.`
          : `${outcome.totalRows} ${outcome.totalRows === 1 ? 'row' : 'rows'}.`}{' '}
        Finished in {outcome.elapsedMs} ms.
      </p>
      <table>
        <caption className="sr-only">Query result</caption>
        <thead>
          <tr>
            {outcome.columns.map((column, index) => (
              <th key={`${column}-${index}`} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {outcome.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => {
                const formatted = formatCell(cell)
                return (
                  <td key={cellIndex} className={formatted.kind === 'null' ? 'cell-null' : undefined}>
                    {formatted.kind === 'null' ? <span className="null-pill">NULL</span> : formatted.text}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
