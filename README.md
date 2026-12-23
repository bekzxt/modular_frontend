# Faculty KPI Assessment — frontend

Frontend prototype for my thesis topic *"Development of an Intelligent System for
Faculty KPI Assessment Against International Academic Rankings"*. It is also my submission for
Assignment 1 (modular frontend architecture) and Assignment 2 (performance optimization).

The app shows how faculty members and departments perform on KPIs that matter for
QS, THE and ARWU. It tells you how far each KPI is from the benchmark and which KPI to improve
first to gain the most points in the selected ranking.

Assignment 2 works with 5,000 generated staff records. Git tags: `a2-initial` is the version before
optimization, `a2-optimized` is the result.

Stack: React 18, TypeScript, Redux Toolkit, React Router 6, Vite, Vitest.

## Running the project

You need Node.js 18 or newer (I used Node 20, see `.nvmrc`).

```bash
npm install
npm run dev
```

Open http://localhost:5173 and sign in with the demo account:

- email: `demo@kpi-assess.dev`
- password: `demo123`

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | dev server with hot reload               |
| `npm run build`     | type check + production build to `dist/` |
| `npm run preview`   | serve the production build               |
| `npm run typecheck` | TypeScript only                          |
| `npm test`          | unit and integration tests (Vitest)      |

Performance (Assignment 2):

| Command                                                         | What it does                                      |
| --------------------------------------------------------------- | ------------------------------------------------- |
| `npm run build:profile && node perf/interactions.mjs dist`      | render time, commits, rendered components         |
| `npm run build && node perf/loading.mjs dist`                   | Lighthouse metrics                                |
| `npm run build:analyze`                                         | bundle treemap in `dist/bundle.html`              |

The scripts need Google Chrome; set `CHROME_PATH` if it is not in the default macOS location.

## Modules

| Module        | What it does                                                                  |
| ------------- | ----------------------------------------------------------------------------- |
| **auth**      | login, session restore after reload, logout, route guard                     |
| **rankings**  | ranking switcher in the header (QS / THE / ARWU), methodology page           |
| **dashboard** | faculty score, indicators vs benchmark, chart by department, recommendations |
| **staff**     | virtualized table of faculty members, KPI editing, analytics, Excel export    |
| **settings**  | light/dark theme, simulated network errors (React Context)                   |

## API

By default the app uses a mock REST API that runs in the browser (`src/shared/api/mock/`).
It has random latency (250–700 ms), returns HTTP-like errors (400, 401, 404, 503) and keeps
data in memory, so everything resets on reload. All people and numbers in it are fictional.

To use a real backend, copy `.env.example` to `.env` and set `VITE_API_URL`.
Endpoints the frontend expects:

| Method | URL                                      | Description                          |
| ------ | ---------------------------------------- | ------------------------------------ |
| POST   | `/auth/login`                            | `{ email, password }` → `{ token, user }` |
| GET    | `/me`                                    | current user                         |
| GET    | `/rankings`                              | rankings with indicators and weights |
| GET    | `/assessment?ranking=qs`                 | faculty-level assessment             |
| GET    | `/staff?ranking=qs`                      | faculty members with their score     |
| GET    | `/staff/:id/assessment?ranking=qs`       | KPI breakdown and recommendations    |
| PATCH  | `/staff/:id/kpis?ranking=qs`             | `{ key, value }` update one KPI      |

### Assessment model

The mock backend scores people like this (`src/shared/api/mock/scoring.ts`):

1. indicator score = min(value / benchmark, 1) × 100;
2. total score = weighted average of indicator scores, weights come from the ranking;
3. recommendation gain = weight × (100 − indicator score) / 100, so it shows how many points
   the total score grows if the benchmark is reached. Top 3 by gain are shown.

Weights and benchmarks are simplified for the prototype. They are not the official
methodology of the ranking agencies. In the thesis system this part is done on the server.

## Project structure

```
src/
  app/              composition root: store, routes, layout, global styles
  features/
    auth/           login, RequireAuth
    rankings/       ranking switcher, methodology page
    dashboard/      faculty overview
    staff/          faculty members and their KPIs
    settings/       theme and dev options (Context API)
  shared/
    api/            http client, API types, mock backend (mock/)
    hooks/          useDebounce, useLocalStorage
    lib/            cross-feature events, helpers, typed dispatch
    ui/             Button, Card, Spinner, ErrorMessage, AsyncView, ScoreBar, RecommendationList
```

Inside a feature:

- `api.ts` is data access, the only place that knows URLs
- `*Slice.ts` holds state and business logic (reducers, thunks, selectors)
- `containers/` are components connected to the store (Container pattern)
- `components/` are presentational components that get only props (Presenter pattern)
- `index.ts` is the public API of the feature, other code imports only from it

Dependency rule: `app → features → shared`. Features never import each other. When one feature
has to react to another, it listens to an event from `src/shared/lib/events.ts`.

Diagrams: [docs/architecture.md](docs/architecture.md). Assignment 1 report: [docs/REPORT.md](docs/REPORT.md).

## Demo scenario

1. Sign in and look at the dashboard (QS is selected by default).
2. Switch the ranking in the header to ARWU. The dashboard reloads and the scores drop,
   because ARWU only counts research.
3. Open **Faculty staff** and pick a person with a low score. Edit a KPI from the top
   recommendation, for example publications. The score and the recommendations update.
   Go back to the dashboard and the faculty numbers are reloaded.
4. In **Settings** turn on "Simulate network errors" and repeat. Failed requests show an
   error with a retry button, and an edited value goes back to the old one if saving failed.
5. Reload the page. The session and the selected ranking are restored.
