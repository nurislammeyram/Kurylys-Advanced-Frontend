# Kurylys: construction schedule planner

Assignment 1, Design and Implementation of a Modular Frontend Application Architecture.
Nurislam Meiramov, CSE-2601M.

Kurylys ("construction" in Kazakh) shows where each building site should be today and where it
really is. It is a single-page application for project management and analytics, built with
**React 19, TypeScript and the Context API**.

![Schedule](docs/screenshots/03-schedule.png)

## Run it

You need Node.js 22.22.2 or newer in the 22 line, 24.15 or newer in the 24 line, or 26.

```bash
npm install
npm run dev
```

Open http://localhost:5173 and press **Sign in**. The demo account is already filled in
(`nurislam@kurylys.test`, `demo1234`).

There is no separate backend to start: the mock REST API runs inside the Vite server under `/api`.
Its data is kept in memory and returns to the initial state when the server restarts.

| Command             | What it does                                        |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Application and mock API in development mode        |
| `npm run build`     | Type check and production build in `dist`           |
| `npm run preview`   | Serves the production build with the API            |
| `npm test`          | Unit, component, integration and architecture tests |
| `npm run lint`      | ESLint, including the module boundary rules         |
| `npm run typecheck` | TypeScript in strict mode                           |

## Features

| Feature         | What the user can do                                                               |
| --------------- | ---------------------------------------------------------------------------------- |
| `session`       | Sign in, stay signed in after a reload, edit the profile, sign out                 |
| `schedule`      | See works on a timeline, filter, add and delete works, report progress, move dates |
| `analytics`     | Compare plan and actual progress, see sites behind plan and overbooked crews       |
| `notifications` | Get toasts for new and finished works, read the history                            |
| `settings`      | Choose the theme and notifications, simulate server failures                       |

## Architecture

![Architecture](docs/architecture.png)

Dependencies go in one direction: `app` → `features` → `shared`.

- **Feature-based structure.** A feature is a folder with its own `api`, `model`, `containers` and
  `components`. Other modules import only its `index.ts`.
- **Container/Presenter.** Containers read state and call actions. Components get props only.
- **Context API with reducers.** Each feature owns its state. State and actions are in separate contexts.
- **Dependency Injection.** `src/app/services.ts` creates all services, and providers receive them as props.
- **Typed events.** Features announce events, and `src/app/integrations.tsx` decides who reacts.

The rules are checked by ESLint and by `src/architecture.test.ts`, so a wrong import fails `npm run lint` and `npm test`.

More: [project structure](docs/PROJECT_STRUCTURE.md), [technical report](docs/Technical_Report.pdf).

## Demo in 5 minutes

1. Sign in. The loading state is visible before the schedule appears.
2. Press **New work** and add one. The timeline updates and a toast comes from another feature.
3. Select **Frame, floors 1 to 5**, set progress to 40% and save. The bar turns from red to green.
4. Open **Analytics**. The headline, chart and table already include both changes.
5. In **Settings** choose **Reject changes**, go back and save progress again. The new value appears,
   the server refuses, and the old value returns with an explanation.
6. Choose **Reject everything** and reload the Schedule page. Only the data area shows an error.
   Turn failures off and press **Load again**.
