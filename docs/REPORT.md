# Design and Implementation of a Modular Frontend Application Architecture

Assignment 1, technical report
Amirov Bekzat, CSE-2604M
Source code: https://github.com/bekzxt/modular_frontend

## 1. Introduction

My thesis topic is "Development of an Intelligent System for Faculty KPI Assessment Against
International Academic Rankings", so for this assignment I decided to build the frontend of that
system instead of a separate demo project. The idea of the system is simple. A university quality
assurance office wants to know how its faculty looks from the point of view of rankings like QS,
THE and ARWU, which departments and people are far from the expected level, and what to improve
first to get the most points.

The application is a single page app. The user signs in, chooses a ranking in the header and sees
a dashboard with the faculty score, indicator scores, a chart by department and a short list of
recommendations. On the staff page the user can find a faculty member, look at their KPIs compared
with the benchmarks and correct a value; the score is recalculated right away.

The backend of the thesis system (data collection from Scopus and other sources, the assessment
model) is a separate part of the work. Here it is replaced by a mock REST API that runs in the
browser. It has random delay, returns errors like a real server and implements a simple scoring
model, which was enough to test the frontend properly.

## 2. Requirements

From the problem statement and my topic I got five functional modules:

| Module         | Main functions                                                         |
| -------------- | ---------------------------------------------------------------------- |
| Authentication | login, keeping the session after reload, logout                       |
| Rankings       | choosing QS / THE / ARWU, page with indicators, weights and benchmarks |
| Dashboard      | faculty score, indicator scores, department chart, recommendations    |
| Staff          | search and filter by department, KPI breakdown, editing KPI values    |
| Settings       | light or dark theme, option to simulate network errors                |

The first version of the project also had notifications and profile editing, but I removed them
later. They did not show anything new about the architecture, and the assignment only requires
three features.

Six KPIs are stored for each person: publications per year, citations per paper, h-index, share of
papers with international co-authors, student satisfaction and research funding. Every ranking uses
its own weights and benchmarks. ARWU, for example, does not look at teaching at all, so student
satisfaction is not part of its score. An indicator gets min(value / benchmark, 1) × 100 points,
the personal score is the weighted average of indicator points, and faculty or department scores
are averages of personal scores. A recommendation shows how many points the total score would grow
if one indicator reached its benchmark. The weights I used are simplified and are not the official
methodology of the ranking agencies; for the frontend this does not matter, because it only shows
what the API returns.

Besides the functions, there were a few requirements that influenced the structure more. Modules
should be developed independently and should not depend on each other's internal files. It should
always be clear where data is stored and what changed it. Every request needs loading, success and
error states, and a slow response must never overwrite newer data. The logic should be testable
without rendering React components.

The hardest part was the places where modules affect each other. When the ranking changes, both the
dashboard and the staff list have to be scored again. When a KPI is edited, the faculty numbers on
the dashboard become outdated. Logout has to clear all data, and a 401 response from any request has
to log the user out. Most of the decisions below are about handling these cases without direct
imports between modules.

## 3. Architecture

### 3.1 Layers

I used a feature-based structure with three layers (Figure 1). The `app` layer is the composition
root: it creates the store, defines the routes and the page layout. The `features` layer has one
folder per module. The `shared` layer contains code that does not belong to any feature: the HTTP
client, API types, the mock backend, common UI components and hooks.

![Figure 1. Layers of the application](diagrams/layers.svg)

Dependencies go only one way: app → features → shared. A feature may import from shared but never
from another feature, and shared code knows nothing about the layers above it. I checked this with a
simple grep over `src/features`, and there are no imports between features at the moment.

### 3.2 Inside a feature

All features have the same layout, so it is easy to find things in any of them. The file `api.ts`
contains the requests and is the only place that knows the URLs. The slice file (for example
`staffSlice.ts`) contains the state, the async thunks and the business rules. The `containers`
folder has components connected to Redux, and the `components` folder has presentational components
that only receive props. Finally, `index.ts` is the public API of the feature: other code is
allowed to import only what is exported there, and everything else is private.

![Figure 2. Container/Presenter split in the staff feature](diagrams/feature.svg)

Figure 2 shows how this looks for the staff module. `StaffPage` is the container. It reads data from
the store, starts requests and passes plain values and callbacks to the presenters. `KpiTable`, for
example, only renders the indicators and calls `onSave(key, value, previous)` when the user saves a
cell; which row is being edited is kept in its local state, and it does not know that Redux exists.
The rules (optimistic update, rollback, ignoring old responses) are in the slice, and the requests are
in `api.ts`. So UI, business logic and data access are separated, as the assignment requires.

Two small components, `ScoreBar` and `RecommendationList`, are needed both by the dashboard and the
staff page. I moved them to `shared/ui`, because otherwise one feature would have to import the
other.

### 3.3 Components

| Component                                  | Role      | Responsibility                                  |
| ------------------------------------------ | --------- | ----------------------------------------------- |
| Layout                                     | app       | header with navigation, ranking switcher, logout |
| RequireAuth                                | container | redirect to login, loading the user after reload |
| RankingSwitcher / RankingSelect            | C / P     | loading rankings, changing the selection        |
| DashboardPage                              | container | loading the faculty assessment                  |
| SummaryCards, IndicatorScores, DepartmentChart | P     | numbers, score bars, SVG chart                  |
| StaffPage                                  | container | list, filters, selected person, saving KPIs     |
| StaffList, MemberAssessment, KpiTable      | P         | list, KPI breakdown, editable cells             |
| AsyncView (shared)                         | P         | the same loading / error view on every page     |

### 3.4 Communication between features

Since features cannot import each other, they communicate through events. An event is just a Redux
action declared in `shared/lib/events.ts`. The module that owns the change dispatches it, and any
other module can react in its own reducer (Figure 3).

![Figure 3. Communication through shared events](diagrams/events.svg)

When the user picks another ranking, the rankings module saves the choice and dispatches
`rankingChanged`. The dashboard and staff slices store the new ranking id and reset their status to
"idle". The page that is open at that moment sees the idle status and loads new data; the other page
does it when the user opens it. After a KPI is saved, the staff module dispatches `kpiUpdated`, and the
dashboard only marks its data as stale, so the faculty numbers are reloaded on the next visit and not
while the user is still editing. Logout works the same way: auth dispatches `userLoggedOut` and every
slice resets itself, so auth does not need to know which other slices exist.

This is basically publish/subscribe. The publisher does not know who listens, and if I add a new
module later, for example reports, it can subscribe to `rankingChanged` without any change in the
rankings module.

### 3.5 Dependency injection

React does not have a DI container like Angular, so I used a few simple techniques. The HTTP client
needs the current token, and on a 401 response it has to log the user out. If it imported the store
directly, there would be a circular import (store → auth → api → http client → store). Instead the
client has a `configureHttpClient` function, and the app layer passes two functions to it at startup:
one returns the token, the other dispatches logout. The store is created by a factory, `makeStore()`,
so tests can create their own store. UI settings are provided through `SettingsProvider` and read with
the `useSettings()` hook. The backend itself is also replaceable: if `VITE_API_URL` is set, the client
sends real requests, otherwise it uses the mock. For the thesis this is important, because the real
backend can be connected later without changing the UI.

## 4. Implementation

The project uses React 18 with TypeScript, Redux Toolkit, React Router 6 and Vite. The store has four
slices: auth, rankings, dashboard and staff. Settings are kept in React Context, because the theme
is only a UI preference and no business logic depends on it. Search text, the department filter and
the edited cell are plain `useState`, since only one component needs them.

Login is an async thunk. The token is written to localStorage inside the thunk and not in the reducer,
so reducers stay pure. After a page reload only the token is known, so `RequireAuth` requests the
current user; if the token is no longer valid, the server answers 401 and the user is logged out.

The dashboard gets everything from one request, `/assessment?ranking=...`. I drew the department
chart with plain SVG, because a chart library would add around 100 KB to the bundle for four bars.
The staff list is sorted by score and filtered on the client; the search field uses the
`useDebounce` hook so the list is not filtered on every key press. The other reusable hook is
`useLocalStorage`, which the settings use.

![Figure 4. Dashboard of the application with ARWU selected](img.png)

The mock server has a small route table with URL parameters and query strings, checks the token,
validates input (for example satisfaction must be between 0 and 5) and can fail on purpose. One
detail is important here: Redux Toolkit freezes objects that get into the state, while the mock
database changes the same objects later. So the mock returns copies of the data
(`structuredClone`), like a real server that sends JSON.

One more decision is about the selected ranking. Three slices need it, but if the dashboard read it
from the rankings slice, that would be a dependency between features. So every slice keeps its own
copy of the ranking id, starts from the same value saved in localStorage and updates it on
`rankingChanged`. The value is duplicated, but it can change in only one way, so the copies cannot get
out of sync. An integration test checks this.

Selectors are typed only with the part of the state they read, for example `{ staff: StaffState }`,
instead of the global `RootState`. If features imported `RootState` from the app layer, the
dependency rule would be broken.

## 5. Asynchronous state

Each request has a status (idle, loading, succeeded or failed) and an error message, which are set by
the pending, fulfilled and rejected actions that `createAsyncThunk` generates. The staff module has
three separate statuses: the list, the assessment of the selected person and saving. Because of this,
a failed save shows an error but does not hide the table. All pages use the `AsyncView` component: if
there is no data yet it shows a spinner or an error with a "Try again" button, and if data is already
there it keeps it on screen during a refresh and shows the error above it.

To keep updates predictable I did the following. All changes go through reducers, so every change can
be seen in Redux DevTools. Duplicate requests are blocked with the `condition` option of
`createAsyncThunk`; without it, React StrictMode sends every request twice in development mode. Old
responses are ignored: if the user switches from QS to ARWU while the QS request is still running, the
QS response can arrive later, so the reducers compare the ranking in the request with the current one
and drop the old data. The same check is done for the selected person.

Editing a KPI uses an optimistic update. The new value appears in the table immediately, and if the
server returns an error, the previous value (passed to the thunk) is put back and a message is shown.
After a successful save the assessment of the person is loaded again, because the score and the
recommendations change. Pages reload data only when the status is idle or the data is stale after a
success; after an error they wait for the user to press "Try again", so there are no retry loops.

Communication between independent components can be seen in two places. The ranking switcher lives in
the header, but changing it re-scores the open page. Saving a KPI on the staff page makes the
dashboard reload its numbers. Both cases are covered by integration tests that use the real store,
the mock server and the HTTP client.

## 6. Evaluation

### 6.1 What works well

Adding a module means adding a folder, one reducer and one route. When I removed notifications and
profile editing from the first version, I only deleted their folders and two lines in the app layer,
and nothing else had to change. Presentational components can be redesigned without touching the
logic. The business rules and the scoring are plain functions, so 18 tests run in less than a second
without a browser. And the real backend can be connected with one environment variable.

### 6.2 Possible problems

The `shared` folder can easily become a place for everything. All domain types are already in one
file, and with more modules I would split them by entity, like in Feature-Sliced Design. Events are
convenient but not very visible: to see who reacts to `rankingChanged` you have to search the code, so
with many events they need to be documented. The dependency rule is only checked by hand; in a team I
would add an ESLint rule (`no-restricted-imports` or `eslint-plugin-boundaries`) so that the CI fails
on an import between features.

There is also some repeated code. Loading statuses, blocking duplicates and staleness are written by
hand in every slice, which is fine for four slices but not for twenty. The ranking id copied in three
slices has the same issue; keeping it in the URL would remove the copies and also make links
shareable. Finally, the staff list is filtered in the browser, which works for one faculty but not
for a whole university, where filtering and pagination have to move to the server. The bundle is
223 KB (73 KB gzip) and is loaded at once; code splitting would need lazy loading of reducers.

### 6.3 Comparison with other approaches

The most common alternative is a layer-based structure with top-level folders like `components`,
`pages`, `store` and `services`. It is easier to start with, but the code of one module ends up in four
places, nothing stops a component from using any part of the store, and two people working on
different modules still edit the same folders.

| Criterion                     | Feature-based (used here)   | Layer-based            |
| ----------------------------- | --------------------------- | ---------------------- |
| Code of one module            | one folder                  | 4 or more folders      |
| Removing a module             | folder + 2 lines            | search the project     |
| Boundaries between modules    | index.ts of each feature    | none                   |
| Good for                      | medium and large projects   | small projects         |

I also considered using only Context API. It would be enough for auth and settings, but for the
assessment data every consumer would re-render on each change unless I split the context into many
small ones, events between modules would need a self-written event bus, and there would be no
DevTools. Redux Toolkit costs more code, but here it was worth it.

RTK Query or TanStack Query would remove most of the thunks and status fields, because they handle
caching, duplicates and invalidation themselves. `kpiUpdated` would become a cache tag, and the
ranking would be part of the query key. I did not use them on purpose, since the assignment asks to
show how loading and error states are handled, and these libraries hide exactly that. For the real
system I would move server data to RTK Query and keep slices for client state.

Angular has dependency injection built in: interceptors for the token and the 401 response, services
on the root or feature level. In React I had to do the same by hand. Angular gives more structure from
the start but is heavier; I chose React because I have more experience with it. Micro-frontends would
let each module be deployed separately, but then sharing the selected ranking and routing would be
much harder, and for one developer and five modules this is too much.

### 6.4 Why these technologies

TypeScript catches mistakes exactly at the borders between modules, for example a wrong event payload
or a wrong KPI name. Redux Toolkit gives predictable updates and a standard way to describe a request
with createAsyncThunk. React Router 6 lets the login check and the layout be one parent route. Vite
starts quickly, and Vitest uses the same configuration, so path aliases work in tests without extra
setup. I did not add UI or chart libraries: CSS variables are enough for the dark theme and SVG is
enough for one chart, and fewer dependencies are easier to maintain.

## 7. Testing

There are 18 tests. They cover the scoring (limiting the score to 100, weights, order of
recommendations), the mock server (401 without a token, 400 for an unknown ranking or a wrong value,
different results for different rankings), the auth slice, the staff slice (optimistic update,
rollback, ignoring old responses) and two integration tests for the communication between features.
`npm run build` also runs the TypeScript compiler in strict mode. I did not write component tests,
because the presentational components contain almost no logic.

## 8. Conclusion

The result is the frontend of my faculty KPI assessment system, built from five modules on a
three-layer feature-based architecture. Modules talk to each other through shared events instead of
imports, and inside each module the view, the logic and the data access are separated. Requests have
explicit states, old and duplicate responses are handled, and KPI editing uses optimistic updates
with rollback. The backend of the thesis can be developed separately and connected through one
setting. The next steps would be an ESLint rule for module boundaries, RTK Query for server data,
keeping the ranking in the URL and server-side pagination of the staff list.
