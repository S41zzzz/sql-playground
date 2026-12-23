import { beforeEach, describe, expect, it } from 'vitest'
import { clearProgress, loadProgress, saveProgress } from '../../src/storage/progress'

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
    },
  })
})

describe('progress storage', () => {
  it('round-trips solved challenges and drafts', () => {
    saveProgress({
      solved: ['station-names'],
      drafts: { 'challenge:station-names': 'SELECT name FROM stations;' },
      theme: 'dark',
      lastView: 'challenge:station-names',
    })

    expect(loadProgress()).toEqual({
      solved: ['station-names'],
      drafts: { 'challenge:station-names': 'SELECT name FROM stations;' },
      theme: 'dark',
      lastView: 'challenge:station-names',
    })
  })

  it('returns empty progress after clearing', () => {
    saveProgress({
      solved: ['station-names'],
      drafts: { free: 'SELECT 1;' },
      theme: 'light',
      lastView: 'free',
    })
    clearProgress()
    expect(loadProgress().solved).toEqual([])
    expect(loadProgress().drafts).toEqual({})
  })
})
