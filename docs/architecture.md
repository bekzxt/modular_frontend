# Architecture

Short version of the architecture part of the report (`docs/REPORT.md`).

## Layers

![Layers](diagrams/layers.svg)

Dependencies go one way: `app → features → shared`. Features never import each other.

## Inside a feature

![Staff feature](diagrams/feature.svg)

- `components/` are presenters: they get data and callbacks through props and don't know about Redux.
- `containers/` read the store, dispatch thunks and pass plain props down.
- `*Slice.ts` holds the rules: optimistic KPI update, rollback, ignoring outdated responses.
- `api.ts` is the only file that knows endpoint URLs.
- `index.ts` is the public API of the feature.

## Communication between features

![Events](diagrams/events.svg)

Events are plain Redux actions from `src/shared/lib/events.ts`:

| Event            | Dispatched by           | Who reacts and how                                         |
| ---------------- | ----------------------- | ---------------------------------------------------------- |
| `rankingChanged` | rankings (switcher)     | dashboard and staff: store the new id, status → idle, reload |
| `kpiUpdated`     | staff (after save)      | dashboard: `stale = true`, reload on next visit            |
| `userLoggedOut`  | auth                    | every slice resets itself                                  |

## Where state lives

| State                                   | Where                    |
| --------------------------------------- | ------------------------ |
| session, user                           | Redux `auth`             |
| rankings, selected ranking              | Redux `rankings`         |
| faculty assessment                      | Redux `dashboard`        |
| staff list, selected person, KPI detail | Redux `staff`            |
| theme, "simulate errors"                | React Context `settings` |
| search, department filter, edited cell  | component `useState`     |

## Dependency injection

- `configureHttpClient({ getToken, onUnauthorized })` is called from `app/store.ts`, so the http client doesn't import the store.
- `makeStore()` is a factory, tests create their own store.
- `SettingsProvider` + `useSettings()` for UI settings.
- `VITE_API_URL` switches between the mock and a real backend.
