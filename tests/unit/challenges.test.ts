import { describe, expect, it } from 'vitest'
import type { Challenge, Difficulty } from '../../src/challenges/types'
import { gradeOutcomes } from '../../src/checker/grade'
import { CHECK_ROW_LIMIT, runSql } from '../../src/engine/run'
import { openTestDatabase } from './helpers'

const modules = import.meta.glob<{ default: Challenge }>('../../src/challenges/items/*.ts', { eager: true })
const challenges = Object.values(modules).map((module) => module.default)

const difficulties: Difficulty[] = ['intro', 'easy', 'medium', 'hard']

describe('challenge catalog', () => {
  it('loads every challenge file', () => {
    expect(challenges.length).toBeGreaterThanOrEqual(15)
  })

  it('gives every challenge the required fields and a unique id', () => {
    const ids = new Set<string>()
    const orders = new Set<number>()

    for (const challenge of challenges) {
      expect(challenge.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      expect(ids.has(challenge.id)).toBe(false)
      ids.add(challenge.id)

      expect(Number.isInteger(challenge.order)).toBe(true)
      expect(orders.has(challenge.order)).toBe(false)
      orders.add(challenge.order)

      expect(challenge.title.trim().length).toBeGreaterThan(0)
      expect(difficulties).toContain(challenge.difficulty)
      expect(challenge.topic.trim().length).toBeGreaterThan(0)
      expect(challenge.prompt.trim().length).toBeGreaterThan(20)
      expect(challenge.hints.length).toBeGreaterThan(0)
      expect(challenge.hints.every((hint) => hint.trim().length > 0)).toBe(true)
      expect(challenge.solution.trim().length).toBeGreaterThan(0)
      expect(typeof challenge.orderMatters).toBe('boolean')
    }
  })

  it('runs every reference solution, returns rows, and passes its own check', async () => {
    for (const challenge of challenges) {
      const db = await openTestDatabase()
      const outcome = runSql(db, challenge.solution, { maxRows: CHECK_ROW_LIMIT })
      db.close()

      expect(outcome.kind, `${challenge.id} should return rows`).toBe('rows')
      if (outcome.kind !== 'rows') continue
      expect(outcome.rows.length, `${challenge.id} should not be empty`).toBeGreaterThan(0)
      expect(outcome.truncated).toBe(false)

      const graded = gradeOutcomes(challenge, outcome, outcome)
      expect(graded.passed, `${challenge.id}: ${graded.message}`).toBe(true)
    }
  })

  it('rejects a query that returns the wrong columns', async () => {
    const challenge = challenges.find((item) => item.id === 'station-names')
    expect(challenge).toBeDefined()
    if (!challenge) return

    const db = await openTestDatabase()
    const expected = runSql(db, challenge.solution, { maxRows: CHECK_ROW_LIMIT })
    const actual = runSql(db, 'SELECT name, region FROM stations', { maxRows: CHECK_ROW_LIMIT })
    db.close()

    const graded = gradeOutcomes(challenge, actual, expected)
    expect(graded.passed).toBe(false)
    expect(graded.message).toMatch(/column/)
  })
})
