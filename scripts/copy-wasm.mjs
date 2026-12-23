import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = require.resolve('sql.js/dist/sql-wasm.wasm')
const destinationDir = join(root, 'public')

mkdirSync(destinationDir, { recursive: true })
copyFileSync(source, join(destinationDir, 'sql-wasm.wasm'))
