# Project structure

```
mock-api/                   Mock REST API, a Vite plugin
  data.ts                   Seed data, dates are relative to today
  plugin.ts                 Routes, validation, simulated failures
src/
  app/                      Composition root: knows every feature
    main.tsx                Entry point and global providers
    services.ts             Creates and connects all services (Dependency Injection)
    router.tsx              Routes to lazy feature pages
    SignedInArea.tsx        Route guard and providers that live while the user is signed in
    integrations.tsx        Events of one feature become actions of another
    layout/                 Top bar, page fallback, 404
  features/
    session/                Sign-in, route guard, profile
    schedule/               Sites, crews and works on a timeline
    analytics/              Plan/actual curve, sites table, crew load
    notifications/          Toasts, unread counter, history
    settings/               Theme, notification preferences, demo failures
  shared/                   Reusable code without business knowledge
    api/httpClient.ts       fetch wrapper with injected token and error mapping
    hooks/                  useAsyncData, useLoad, useSubmit, useDebouncedValue and others
    lib/                    Event bus, dates, typed localStorage, error text
    ui/                     AsyncView, Button, Field, InlineError
    types/async.ts          AsyncData: idle, loading, success or error
    styles/                 Design tokens and styles
  architecture.test.ts      Checks the dependency rules below
```

## Inside a feature

| Folder        | Responsibility                                          | May use                 |
| ------------- | ------------------------------------------------------- | ----------------------- |
| `api/`        | Interface of the data source and its REST implementation | shared HTTP client      |
| `model/`      | Reducer, provider, domain rules, pure calculations      | `api` types, shared     |
| `containers/` | Connect state, routing and forms to components          | `model`, `components`   |
| `components/` | Presentation: props in, JSX and callbacks out           | shared UI, domain rules |
| `index.ts`    | Public API, the only file other modules import          |                         |

## Dependency rules

1. `shared` imports nothing from `features` or `app`.
2. A feature never imports `app`.
3. A feature is imported only through its `index.ts`.
4. Features do not depend on each other. The single exception is listed in `architecture.test.ts`:
   `analytics` reads `schedule`.

## Adding a feature

1. Create `src/features/<name>` and describe its data source as an interface in `api/`.
2. Write the reducer and provider in `model/`, then containers and components.
3. Export the page and provider from `index.ts`.
4. Create its API in `services.ts`, add the provider to `SignedInArea.tsx` and the page to `router.tsx`.
