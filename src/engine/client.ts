import { timeoutMessage } from './errors'
import type { WorkerRequest, WorkerResponse } from './protocol'
import { CHECK_ROW_LIMIT, DISPLAY_ROW_LIMIT } from './run'
import type { QueryOutcome, QueryTarget, SchemaInfo } from './types'

const QUERY_TIMEOUT_MS = 4_000
const INIT_TIMEOUT_MS = 15_000

type Pending = {
  resolve: (value: WorkerResponse) => void
  reject: (error: Error) => void
  timer: number
}

export class QueryTimeoutError extends Error {
  constructor(seconds: number) {
    super(timeoutMessage(seconds))
    this.name = 'QueryTimeoutError'
  }
}

function wasmUrl(): string {
  return new URL('sql-wasm.wasm', document.baseURI).href
}

export class SqlEngine {
  private worker: Worker | null = null
  private nextId = 1
  private pending = new Map<number, Pending>()
  private starting: Promise<void> | null = null

  start(): Promise<void> {
    if (!this.starting) {
      this.starting = this.boot().catch((error: unknown) => {
        this.starting = null
        throw error
      })
    }
    return this.starting
  }

  async query(sql: string, target: QueryTarget, maxRows = DISPLAY_ROW_LIMIT): Promise<QueryOutcome> {
    await this.start()
    try {
      const response = await this.send(
        { type: 'query', sql, target, maxRows },
        QUERY_TIMEOUT_MS,
      )
      if (!response.ok) return { kind: 'error', message: response.error }
      if (response.type !== 'query') {
        return { kind: 'error', message: 'The database returned an unexpected response.' }
      }
      return response.outcome
    } catch (error) {
      if (error instanceof QueryTimeoutError) {
        await this.restart()
        return { kind: 'error', message: error.message }
      }
      throw error
    }
  }

  async queryForCheck(sql: string): Promise<QueryOutcome> {
    return this.query(sql, 'fresh', CHECK_ROW_LIMIT)
  }

  async reset(): Promise<void> {
    await this.start()
    const response = await this.send({ type: 'reset' }, QUERY_TIMEOUT_MS)
    if (!response.ok) throw new Error(response.error)
  }

  async schema(): Promise<SchemaInfo> {
    await this.start()
    const response = await this.send({ type: 'schema' }, QUERY_TIMEOUT_MS)
    if (!response.ok) throw new Error(response.error)
    if (response.type !== 'schema') throw new Error('The schema could not be read.')
    return response.schema
  }

  dispose(): void {
    this.stopWorker(new Error('The database was closed.'))
    this.starting = null
  }

  private async boot(): Promise<void> {
    this.worker = new Worker(new URL('./sql.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const pending = this.pending.get(event.data.id)
      if (!pending) return
      window.clearTimeout(pending.timer)
      this.pending.delete(event.data.id)
      pending.resolve(event.data)
    }
    this.worker.onerror = () => {
      this.stopWorker(new Error('The database worker stopped unexpectedly.'))
      this.starting = null
    }
    this.worker.onmessageerror = () => {
      this.stopWorker(new Error('The database worker sent a response that could not be read.'))
      this.starting = null
    }

    const response = await this.send({ type: 'init', wasmUrl: wasmUrl() }, INIT_TIMEOUT_MS)
    if (!response.ok) throw new Error(response.error)
  }

  private async restart(): Promise<void> {
    this.stopWorker(new QueryTimeoutError(QUERY_TIMEOUT_MS / 1000))
    this.starting = null
    await this.start()
  }

  private send(
    request: DistributiveOmit<WorkerRequest, 'id'>,
    timeoutMs: number,
  ): Promise<WorkerResponse> {
    const worker = this.worker
    if (!worker) return Promise.reject(new Error('The database worker is not running.'))

    const id = this.nextId
    this.nextId += 1

    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id)
        reject(new QueryTimeoutError(timeoutMs / 1000))
      }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      worker.postMessage({ ...request, id })
    })
  }

  private stopWorker(error: Error): void {
    for (const pending of this.pending.values()) {
      window.clearTimeout(pending.timer)
      pending.reject(error)
    }
    this.pending.clear()
    this.worker?.terminate()
    this.worker = null
  }
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
