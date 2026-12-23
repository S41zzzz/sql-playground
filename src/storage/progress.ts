const STORAGE_KEY = 'quarry.progress.v1'

export type ThemePreference = 'light' | 'dark' | 'system'

export type ProgressState = {
  solved: string[]
  drafts: Record<string, string>
  theme: ThemePreference
  lastView: string
}

const emptyProgress = (): ProgressState => ({
  solved: [],
  drafts: {},
  theme: 'system',
  lastView: 'challenge:station-names',
})

function isTheme(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return {
      solved: Array.isArray(parsed.solved) ? parsed.solved.filter((id) => typeof id === 'string') : [],
      drafts:
        parsed.drafts && typeof parsed.drafts === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.drafts).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
            )
          : {},
      theme: isTheme(parsed.theme) ? parsed.theme : 'system',
      lastView: typeof parsed.lastView === 'string' ? parsed.lastView : emptyProgress().lastView,
    }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Private browsing can refuse storage. The session still works.
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures.
  }
}

export function draftKey(view: string): string {
  return view
}
