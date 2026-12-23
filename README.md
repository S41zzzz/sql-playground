# Quarry

Quarry is a SQL playground that runs entirely in the browser. You write a query, SQLite runs it locally, and a challenge checks the result straight away.

![Quarry showing a solved challenge, the SQL editor, the result table, and the schema](docs/screenshot.png)

**Live site:** [https://brisk-zenith-6f94.apps.grok.bot](https://brisk-zenith-6f94.apps.grok.bot)

## Features

- Real SQL in the browser. SQLite is compiled to WebAssembly and served by the app itself.
- A SQL editor with syntax highlighting. Ctrl+Enter or Cmd+Enter runs the query. Escape moves focus out of the editor.
- A results table that shows `NULL`, empty results, long result sets, and statements that return no table.
- A schema viewer for tables, columns, types, primary keys, and foreign keys.
- Free play, plus 15 original challenges from `SELECT` through window functions. Each challenge has a difficulty, a topic, hints, and a solution you can reveal.
- Instant checking by comparing result sets, not SQL text. Any query that returns the same values passes. Row order is checked only when the challenge asks for an order.
- Challenge checks always run against a fresh copy of the sample data, so an `INSERT`, `UPDATE`, or `DELETE` cannot spoil a later check.
- A reset button that restores the sample database.
- A time limit on each query, so a runaway statement such as an infinite recursive CTE cannot freeze the page.
- Progress and drafts saved in the browser, with a control to clear them.
- Light and dark themes, a layout that works on a phone, and keyboard access throughout.

## The sample database

The practice data describes the **Redcedar Field Network**, a fictional group of ecological field stations. Station names, researchers, species counts, weather readings, equipment, and grants are invented for this project. They do not describe a real organisation or a real survey.

The tables are `stations`, `researchers`, `species`, `surveys`, `observations`, `equipment`, `weather_daily`, and `grants`. The data is large enough for joins, grouping, subqueries, common table expressions, and window functions, and small enough to read in the schema panel.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open the local URL Vite prints.

To build static files:

```bash
npm run build
npm run preview
```

The production build uses relative asset paths, so the `dist` folder can be hosted at a domain root or under a sub-path such as `https://example.com/quarry/`.

## Test it

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

`npm test` runs the unit tests, including a check of every challenge file. `npm run test:e2e` builds the app and drives the main flows in Chromium.

GitHub Actions runs the same lint, type check, unit tests, build, and end-to-end tests on every push and pull request.

## Add a challenge

Each challenge is one file in `src/challenges/items/`. The app and the test suite pick up every file in that folder, so a new challenge is one new file.

1. Copy the template below to a new file, for example `src/challenges/items/16-repair-queue.ts`.
2. Give it a unique `id` and a unique `order`.
3. Write a `solution` that returns at least one row.
4. Run `npm test`. The suite checks the required fields, runs the solution, and confirms the solution passes its own check.

```ts
import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'repair-queue',
  order: 16,
  title: 'Equipment waiting for repair',
  difficulty: 'easy',
  topic: 'WHERE',
  prompt:
    'Which pieces of equipment are in repair? Return label and status. Row order does not matter.',
  hints: [
    'The equipment table has a status column.',
    "Filter with status = 'repair'.",
  ],
  solution: "SELECT label, status FROM equipment WHERE status = 'repair';",
  orderMatters: false,
}

export default challenge
```

Set `orderMatters` to `true` only when the prompt asks for a specific order. The checker compares values by column position. Column names are not graded.

## Architecture

The page never talks to a server for queries.

1. `src/engine/sql.worker.ts` loads sql.js and the WebAssembly file inside a Web Worker.
2. The worker keeps one practice database for free play. A reset rebuilds that database from `src/engine/seed.ts`.
3. Challenge checks open a fresh database from the same seed, run the learner's query, and throw that copy away.
4. `src/checker/compare.ts` compares the learner's result with the result of the reference solution.
5. If a query runs longer than four seconds, the page terminates the worker, starts a new one, and reloads the sample data.

The interface is React. The editor is CodeMirror. Progress lives in `localStorage`.

## Why these tools

- **SQLite through sql.js.** It is a real SQL engine, it runs in the browser, and the WebAssembly file can be shipped with the app.
- **A Web Worker.** SQL runs off the main thread, and a stuck query can be stopped by terminating the worker.
- **Vite.** It builds a static site, bundles the worker, and can serve the app from a sub-path.
- **React and TypeScript.** The interface is ordinary component code, and the types keep challenge files and query results honest.
- **CodeMirror.** It is a maintained editor with SQL highlighting and a keymap that can leave the editor from the keyboard.
- **Vitest and Playwright.** Unit tests cover the checker and the query engine. Browser tests cover the flows a person actually uses.

## Daily backlog

These are small additions. Each one is meant to be a single sitting.

1. Add a challenge that lists equipment currently in repair.
2. Add a challenge that finds stations with no grant.
3. Add a challenge that averages rainfall by region.
4. Add a challenge that lists researchers hired before 2018.
5. Add a challenge that finds species whose conservation status is missing.
6. Add a challenge that uses `LAG` to compare each day's temperature with the previous day at one station.
7. Add a challenge that ranks stations by the number of individuals observed.
8. Add a challenge that joins researchers who work at the same station.
9. Show the previous query in a short session history in free play.
10. Add a button that copies the current result as CSV.
11. Let a challenge link open with `#/challenge/<id>` already selected. The hash route exists; add a visible copy-link control.
12. Remember the last opened schema table.
13. Add a challenge that totals grant amounts per station and includes stations with no grants.
14. Show how many rows a free-play `UPDATE` changed, and name the table when SQLite reports it.
15. Add a compact print stylesheet for the challenge list and the schema.

## Licence

MIT. See [LICENSE](LICENSE). Copyright Sai Harshit Thota.
