import { expect, test, type Page } from '@playwright/test'

async function waitForReady(page: Page) {
  await expect(page.getByRole('button', { name: 'Run query' })).toBeEnabled({ timeout: 20_000 })
}

async function fillEditor(page: Page, sql: string) {
  const editor = page.getByRole('textbox', { name: 'SQL editor' })
  await editor.click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type(sql)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await waitForReady(page)
})

test('loads the first challenge and the schema', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Station roll call' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'stations 10 rows' })).toBeVisible()
  await page.getByRole('button', { name: 'researchers 24 rows' }).click()
  await expect(page.getByRole('rowheader', { name: 'full_name' })).toBeVisible()
  await expect(page.getByText('references stations.station_id')).toBeVisible()
})

test('accepts a correct challenge answer and remembers it', async ({ page }) => {
  await fillEditor(page, 'SELECT name FROM stations')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('status')).toContainText('Correct. Your result matches')
  await expect(page.getByRole('cell', { name: 'Redcedar Cove' })).toBeVisible()

  await page.reload()
  await waitForReady(page)
  await expect(page.getByText('solved')).toBeVisible()
})

test('explains a wrong answer without revealing the solution', async ({ page }) => {
  await fillEditor(page, 'SELECT name, region FROM stations')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('status')).toContainText('returned 2 columns')
  await expect(page.getByText('SELECT name FROM stations;')).toHaveCount(0)
})

test('shows a helpful SQL error', async ({ page }) => {
  await fillEditor(page, 'SELECT name FROM harbours')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('alert')).toContainText('no table named harbours')
})

test('runs a query with the keyboard shortcut and can leave the editor', async ({ page }) => {
  await fillEditor(page, 'SELECT name FROM stations')
  await page.keyboard.press('ControlOrMeta+Enter')
  await expect(page.getByRole('status')).toContainText('Correct. Your result matches')

  await page.getByRole('textbox', { name: 'SQL editor' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Run query' })).toBeFocused()
})

test('free play shows NULL, empty results, and statements with no table', async ({ page }) => {
  await page.getByRole('button', { name: /Free play/ }).click()
  await fillEditor(page, 'SELECT conservation_status FROM species WHERE species_id = 24')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByText('NULL', { exact: true })).toBeVisible()

  await fillEditor(page, "SELECT name FROM stations WHERE region = 'desert'")
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByText('The query returned no rows. Columns: name.', { exact: false })).toBeVisible()

  await fillEditor(page, "UPDATE stations SET elevation_m = elevation_m WHERE station_id = 1")
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByText(/returned no result table/)).toBeVisible()
})

test('a data change in free play does not affect challenge grading, and reset restores the data', async ({ page }) => {
  await page.getByRole('button', { name: /Free play/ }).click()
  await fillEditor(page, "UPDATE stations SET name = 'Changed Cove' WHERE station_id = 1")
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByText(/returned no result table/)).toBeVisible()

  await fillEditor(page, 'SELECT name FROM stations WHERE station_id = 1')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('cell', { name: 'Changed Cove' })).toBeVisible()

  await page.getByRole('button', { name: /Station roll call/ }).click()
  await fillEditor(page, 'SELECT name FROM stations')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('status')).toContainText('Correct. Your result matches')
  await expect(page.getByRole('cell', { name: 'Redcedar Cove' })).toBeVisible()

  await page.getByRole('button', { name: /Free play/ }).click()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Reset database' }).click()
  await fillEditor(page, 'SELECT COUNT(*) AS n FROM stations')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('cell', { name: '10' })).toBeVisible()
})

test('stops a runaway query and keeps working afterwards', async ({ page }) => {
  await page.getByRole('button', { name: /Free play/ }).click()
  await fillEditor(
    page,
    'WITH RECURSIVE forever(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM forever) SELECT n FROM forever',
  )
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('alert')).toContainText('ran longer than 4 seconds', { timeout: 15_000 })

  await fillEditor(page, 'SELECT name FROM stations LIMIT 1')
  await page.getByRole('button', { name: 'Run query' }).click()
  await expect(page.getByRole('cell', { name: 'Redcedar Cove' })).toBeVisible()
})

test('saves a draft and can clear saved work', async ({ page }) => {
  await fillEditor(page, 'SELECT name FROM stations -- draft')
  await page.waitForTimeout(400)
  await page.reload()
  await waitForReady(page)
  await expect(page.getByRole('textbox', { name: 'SQL editor' })).toContainText('draft')

  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Clear saved work' }).click()
  await expect(page.getByRole('textbox', { name: 'SQL editor' })).not.toContainText('draft')
})

test('switches to the dark theme', async ({ page }) => {
  const themeButton = page.getByRole('button', { name: /Theme:/ })
  await themeButton.click()
  await themeButton.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('serves the WebAssembly file from the app itself', async ({ page }) => {
  const response = await page.request.get('/sql-wasm.wasm')
  expect(response.ok()).toBeTruthy()
  expect(response.headers()['content-type'] ?? '').toMatch(/wasm|octet-stream/)
})
