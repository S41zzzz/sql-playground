import type { QueryOutcome, QueryTarget, SchemaInfo } from './types'

export type WorkerRequest =
  | { id: number; type: 'init'; wasmUrl: string }
  | { id: number; type: 'query'; sql: string; target: QueryTarget; maxRows: number }
  | { id: number; type: 'reset' }
  | { id: number; type: 'schema' }

export type WorkerResponse =
  | { id: number; ok: true; type: 'ready' }
  | { id: number; ok: true; type: 'query'; outcome: QueryOutcome }
  | { id: number; ok: true; type: 'reset' }
  | { id: number; ok: true; type: 'schema'; schema: SchemaInfo }
  | { id: number; ok: false; error: string }
