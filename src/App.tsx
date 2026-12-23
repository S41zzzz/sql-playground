import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { challengeById, challenges } from './challenges/catalog'
import type { Challenge } from './challenges/types'
import { gradeOutcomes } from './checker/grade'
import type { CheckResult } from './checker/compare'
import { SqlEngine } from './engine/client'
import type { QueryOutcome, SchemaInfo } from './engine/types'
import {
  clearProgress,
  loadProgress,
  saveProgress,
  type ProgressState,
  type ThemePreference,
} from './storage/progress'
import { ResultsTable } from './ui/ResultsTable'
import { SchemaViewer } from './ui/SchemaViewer'
import { SqlEditor } from './ui/SqlEditor'

type View = { kind: 'free' } | { kind: 'challenge'; id: string }
type MobilePanel = 'challenges' | 'work' | 'schema'

const FREE_DRAFT = 'free'

function viewKey(view: View): string {
  return view.kind === 'free' ? FREE_DRAFT : `challenge:${view.id}`
}

function parseHash(): View | null {
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (hash === 'free') return { kind: 'free' }
  const match = hash.match(/^challenge\/([a-z0-9-]+)$/)
  if (match?.[1] && challengeById(match[1])) return { kind: 'challenge', id: match[1] }
  return null
}

function writeHash(view: View): void {
  const next = view.kind === 'free' ? '#/free' : `#/challenge/${view.id}`
  if (window.location.hash !== next) {
    window.history.replaceState(null, '', next)
  }
}

function resolveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference === 'light' || preference === 'dark') return preference
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function starterFor(view: View): string {
  if (view.kind === 'free') {
    return 'SELECT name, region, elevation_m\nFROM stations\nORDER BY name;'
  }
  return ''
}

export function App() {
  const engineRef = useRef<SqlEngine | null>(null)
  const runButtonRef = useRef<HTMLButtonElement>(null)
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())
  const [view, setView] = useState<View>(() => parseHash() ?? { kind: 'challenge', id: challenges[0]?.id ?? 'station-names' })
  const [sql, setSql] = useState(() => {
    const initial = parseHash() ?? { kind: 'challenge' as const, id: challenges[0]?.id ?? 'station-names' }
    const stored = loadProgress().drafts[viewKey(initial)]
    return stored ?? starterFor(initial)
  })
  const [outcome, setOutcome] = useState<QueryOutcome | null>(null)
  const [check, setCheck] = useState<CheckResult | null>(null)
  const [schema, setSchema] = useState<SchemaInfo | null>(null)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [hintCount, setHintCount] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('work')
  const [announcement, setAnnouncement] = useState('')
  const expectedCache = useRef(new Map<string, QueryOutcome>())

  const challenge: Challenge | undefined = view.kind === 'challenge' ? challengeById(view.id) : undefined
  const solved = useMemo(() => new Set(progress.solved), [progress.solved])
  const theme = resolveTheme(progress.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }, [theme])

  useEffect(() => {
    if (progress.theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      document.documentElement.dataset.theme = resolveTheme('system')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [progress.theme])

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    const engine = new SqlEngine()
    engineRef.current = engine
    let cancelled = false

    engine
      .start()
      .then(async () => {
        const nextSchema = await engine.schema()
        if (cancelled) return
        setSchema(nextSchema)
        setReady(true)
        setAnnouncement('Database ready.')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const message = error instanceof Error ? error.message : 'The database could not start.'
        setEngineError(message)
        setAnnouncement(message)
      })

    return () => {
      cancelled = true
      engine.dispose()
    }
  }, [])

  useEffect(() => {
    const onHash = () => {
      const next = parseHash()
      if (next) setView(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const openView = useCallback(
    (next: View) => {
      const currentKey = viewKey(view)
      const nextKey = viewKey(next)
      const drafts = { ...progress.drafts, [currentKey]: sql }
      setProgress((current) => ({
        ...current,
        drafts: { ...current.drafts, [currentKey]: sql },
        lastView: nextKey,
      }))
      setSql(drafts[nextKey] ?? starterFor(next))
      setView(next)
      writeHash(next)
      setOutcome(null)
      setCheck(null)
      setHintCount(0)
      setShowSolution(false)
      setMobilePanel('work')
    },
    [progress.drafts, sql, view],
  )

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setProgress((current) => ({
        ...current,
        drafts: { ...current.drafts, [viewKey(view)]: sql },
        lastView: viewKey(view),
      }))
    }, 250)
    return () => window.clearTimeout(handle)
  }, [sql, view])

  const runQuery = useCallback(async () => {
    const engine = engineRef.current
    if (!engine || !ready || busy) return
    setBusy(true)
    setCheck(null)
    try {
      if (view.kind === 'free') {
        const result = await engine.query(sql, 'practice')
        setOutcome(result)
        const nextSchema = await engine.schema()
        setSchema(nextSchema)
        setAnnouncement(describeOutcome(result))
        return
      }

      if (!challenge) return
      const actual = await engine.queryForCheck(sql)
      setOutcome(actual)

      let expected = expectedCache.current.get(challenge.id)
      if (!expected) {
        expected = await engine.queryForCheck(challenge.solution)
        expectedCache.current.set(challenge.id, expected)
      }

      if (actual.kind === 'error') {
        setCheck(null)
        setAnnouncement(actual.message)
        return
      }

      const graded = gradeOutcomes(challenge, actual, expected)
      setCheck(graded)
      setAnnouncement(graded.message)
      if (graded.passed) {
        setProgress((current) =>
          current.solved.includes(challenge.id)
            ? current
            : { ...current, solved: [...current.solved, challenge.id] },
        )
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The query could not be run.'
      setOutcome({ kind: 'error', message })
      setAnnouncement(message)
    } finally {
      setBusy(false)
    }
  }, [busy, challenge, ready, sql, view.kind])

  async function resetDatabase() {
    const engine = engineRef.current
    if (!engine || !ready) return
    const confirmed = window.confirm('Reset the sample database to its original rows? Your saved queries stay as they are.')
    if (!confirmed) return
    setBusy(true)
    try {
      await engine.reset()
      setSchema(await engine.schema())
      setOutcome(null)
      setCheck(null)
      setAnnouncement('Database reset to the original sample data.')
    } finally {
      setBusy(false)
    }
  }

  function clearSavedWork() {
    const confirmed = window.confirm('Clear solved challenges and saved drafts from this browser?')
    if (!confirmed) return
    clearProgress()
    const fresh = loadProgress()
    setProgress({ ...fresh, theme: progress.theme })
    setSql(starterFor(view))
    setOutcome(null)
    setCheck(null)
    setHintCount(0)
    setShowSolution(false)
    setAnnouncement('Saved progress and drafts were cleared.')
  }

  function cycleTheme() {
    const order: ThemePreference[] = ['system', 'light', 'dark']
    const next = order[(order.indexOf(progress.theme) + 1) % order.length] ?? 'system'
    setProgress((current) => ({ ...current, theme: next }))
  }

  const solvedCount = challenges.filter((item) => solved.has(item.id)).length

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="currentColor" opacity="0.12" />
            <path d="M12 44h40" stroke="var(--copper)" strokeWidth="4" strokeLinecap="round" />
            <path d="M16 34h32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <path d="M20 24h24" stroke="var(--moss)" strokeWidth="4" strokeLinecap="round" />
            <path d="M24 14h16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
          <div>
            <p className="wordmark">Quarry</p>
            <p className="tagline">SQL practice in the browser</p>
          </div>
        </div>
        <div className="top-actions">
          <button type="button" className="ghost" onClick={cycleTheme}>
            Theme: {progress.theme}
          </button>
          <button type="button" className="ghost" onClick={resetDatabase} disabled={!ready || busy}>
            Reset database
          </button>
          <button type="button" className="ghost" onClick={clearSavedWork}>
            Clear saved work
          </button>
        </div>
      </header>

      <nav className="mobile-tabs" aria-label="Workspace sections">
        {(
          [
            ['challenges', 'Challenges'],
            ['work', 'Query'],
            ['schema', 'Schema'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={mobilePanel === id ? 'tab active' : 'tab'}
            aria-pressed={mobilePanel === id}
            onClick={() => setMobilePanel(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="layout">
        <aside className={mobilePanel === 'challenges' ? 'rail show' : 'rail'} aria-label="Challenges and free play">
          <button
            type="button"
            className={view.kind === 'free' ? 'challenge-link active' : 'challenge-link'}
            onClick={() => openView({ kind: 'free' })}
          >
            <span className="challenge-index">Free</span>
            <span>
              <strong>Free play</strong>
              <small>Query anything. Changes stay until you reset.</small>
            </span>
          </button>
          <p className="rail-label">
            Challenges <span>{solvedCount}/{challenges.length}</span>
          </p>
          <ol className="challenge-list">
            {challenges.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={view.kind === 'challenge' && view.id === item.id ? 'challenge-link active' : 'challenge-link'}
                  onClick={() => openView({ kind: 'challenge', id: item.id })}
                  aria-current={view.kind === 'challenge' && view.id === item.id ? 'true' : undefined}
                >
                  <span className="challenge-index">{String(item.order).padStart(2, '0')}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>
                      {item.difficulty} · {item.topic}
                      {solved.has(item.id) ? ' · solved' : ''}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <main id="workspace" className={mobilePanel === 'work' ? 'workspace show' : 'workspace'}>
          {engineError ? (
            <p className="banner error" role="alert">
              {engineError}
            </p>
          ) : null}

          {view.kind === 'free' ? (
            <section className="prompt-card">
              <p className="eyebrow">Free play</p>
              <h1>Ask the sample database anything</h1>
              <p>
                SELECT, JOIN, and window functions all run here. INSERT, UPDATE, DELETE, and CREATE also run, and they
                change this practice copy until you reset the database. Challenge checks always use a fresh copy, so a
                change made here cannot spoil a later check.
              </p>
            </section>
          ) : challenge ? (
            <section className="prompt-card">
              <p className="eyebrow">
                Challenge {String(challenge.order).padStart(2, '0')} · {challenge.difficulty} · {challenge.topic}
              </p>
              <h1>{challenge.title}</h1>
              <p>{challenge.prompt}</p>
              <p className="grading-note">
                Any query that returns the same values passes. Column names are not graded.
                {challenge.orderMatters ? ' Row order is graded for this challenge.' : ' Row order is not graded.'}
              </p>
              <div className="prompt-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => setHintCount((count) => Math.min(challenge.hints.length, count + 1))}
                  disabled={hintCount >= challenge.hints.length}
                >
                  {hintCount === 0 ? 'Show a hint' : 'Show another hint'}
                </button>
                <button type="button" className="ghost" onClick={() => setShowSolution((open) => !open)}>
                  {showSolution ? 'Hide solution' : 'Reveal solution'}
                </button>
              </div>
              {hintCount > 0 ? (
                <ol className="hints">
                  {challenge.hints.slice(0, hintCount).map((hint) => (
                    <li key={hint}>{hint}</li>
                  ))}
                </ol>
              ) : null}
              {showSolution ? (
                <pre className="solution">
                  <code>{challenge.solution}</code>
                </pre>
              ) : null}
            </section>
          ) : (
            <p className="banner error">That challenge is not in this set.</p>
          )}

          <section className="editor-card" aria-labelledby="editor-heading">
            <div className="editor-toolbar">
              <h2 id="editor-heading">Query</h2>
              <p className="muted">Ctrl+Enter or Cmd+Enter runs. Escape leaves the editor.</p>
            </div>
            <SqlEditor
              value={sql}
              onChange={setSql}
              onRun={() => {
                void runQuery()
              }}
              onLeave={() => runButtonRef.current?.focus()}
              disabled={!ready || busy}
            />
            <div className="editor-actions">
              <button
                ref={runButtonRef}
                type="button"
                className="primary"
                onClick={() => {
                  void runQuery()
                }}
                disabled={!ready || busy}
              >
                {busy ? 'Running…' : 'Run query'}
              </button>
            </div>
          </section>

          {check ? (
            <p className={check.passed ? 'banner success' : 'banner warn'} role="status">
              {check.message}
            </p>
          ) : null}

          <section className="results-card" aria-labelledby="results-heading">
            <h2 id="results-heading">Result</h2>
            <ResultsTable outcome={outcome} busy={busy} />
          </section>
        </main>

        <aside className={mobilePanel === 'schema' ? 'schema-rail show' : 'schema-rail'} aria-label="Database schema">
          <h2>Schema</h2>
          <SchemaViewer schema={schema} />
        </aside>
      </div>

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}

function describeOutcome(outcome: QueryOutcome): string {
  if (outcome.kind === 'error') return outcome.message
  if (outcome.kind === 'statement') return 'Statement executed. No result table was returned.'
  if (outcome.kind === 'empty') return 'The query returned no rows.'
  return `The query returned ${outcome.totalRows} ${outcome.totalRows === 1 ? 'row' : 'rows'}.`
}
