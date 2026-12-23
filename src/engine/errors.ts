const TABLE_MISSING = /no such table: (\S+)/i
const COLUMN_MISSING = /no such column: (\S+)/i
const SYNTAX = /near "([^"]+)": syntax error/i

export function explainSqlError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error)
  const message = raw.replace(/^Error:\s*/i, '').trim()

  const table = message.match(TABLE_MISSING)
  if (table?.[1]) {
    return `There is no table named ${table[1]}. Open the schema panel to see the table names in this database.`
  }

  const column = message.match(COLUMN_MISSING)
  if (column?.[1]) {
    return `There is no column named ${column[1]}. Check the schema for the exact column names, including underscores.`
  }

  const syntax = message.match(SYNTAX)
  if (syntax?.[1]) {
    return `SQLite could not parse this query near "${syntax[1]}". Check spelling, commas, and that every opening parenthesis or quote is closed.`
  }

  if (/incomplete input/i.test(message)) {
    return 'The query looks unfinished. SQLite reached the end of the text before the statement was complete.'
  }

  if (/UNIQUE constraint failed/i.test(message)) {
    return `${message} A unique column already holds that value.`
  }

  if (/FOREIGN KEY constraint failed/i.test(message)) {
    return `${message} A referenced row is missing, or a row is still referenced by another table.`
  }

  return message || 'SQLite rejected this query.'
}

export function timeoutMessage(seconds: number): string {
  return `This query ran longer than ${seconds} seconds and was stopped, so the page stays responsive. Add a LIMIT, or check a recursive query for a missing stop condition. The database was reloaded from the original sample data.`
}
