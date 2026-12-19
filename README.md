# Daymark — a little more in focus

Daymark is a private, multi-user personal task manager built for the GetFly Technologies internship assignment. It pairs a calm, responsive React workspace with a protected Express API and MongoDB persistence so each person can plan and manage their own tasks.

**GitHub repository:** [Shrushti77/Daymark-personal-todo](https://github.com/Shrushti77/Daymark-personal-todo) (public)

## What it does

- Private registration, login, session restore and logout.
- Create, view, edit, complete, reopen and delete tasks with a title, description, priority and due date/time.
- Independent, addressable pages for the overview, calendar, task filters and profile. The shared navigation stays in place as the URL changes; browser back/forward and direct links work.
- A focused overview with a personalized greeting, local date, original 3D identity, daily note, task summaries, progress visualization, a short Today preview and quick task creation. It does not embed the full calendar or full task lists.
- A full interactive month calendar with month/Today navigation, selectable dates, task-status markers, a selected-day agenda, priority and time details, date-prefilled task creation, editing and completion/reopening.
- Today tasks grouped by local due time (morning, afternoon and evening). Upcoming and overdue lists exclude completed tasks; overdue means past due and incomplete. Completed tasks can be reopened and show their recorded completion date/time and due date.
- Search by task title or description; filter by priority; sort by due date, priority or creation date.
- Profile name/email editing, password change and sign out.
- A curated set of 61 original daily notes. A note is deterministic for the local calendar date, stable across reloads, changes on the next date and does not repeat on adjacent days. The calendar uses the same rule for its selected date; no famous-person attribution is invented.
- A midnight-plum/lavender design with restrained lime highlights, a single 3D focal point, responsive mobile navigation, reduced-motion support and useful loading, empty, success and error states.
- Backend ownership checks for every task read, edit, completion change and deletion. Task owner IDs are derived from verified authentication, never from client input.

There are no admin accounts, task sharing or task assignment features.

## Application pages

| Path | Page | Contents |
| --- | --- | --- |
| `/overview` | Overview | Personal welcome and date, daily note, original 3D hero, summary cards, progress, small Today preview and quick-create actions. |
| `/calendar` | Calendar | Interactive month grid, task markers, selected-day agenda and date-specific note. |
| `/tasks` | All tasks | Every task belonging to the signed-in user. |
| `/pending` | Pending | All incomplete tasks. |
| `/today` | Today | Incomplete tasks due today, grouped by due-time period. |
| `/upcoming` | Upcoming | Incomplete tasks due after today. |
| `/overdue` | Overdue | Incomplete tasks whose due time has passed. |
| `/completed` | Completed | Completed tasks, completion information and reopen actions. |
| `/profile` | Your profile | Account details, password change and sign-out access. |

All pages share the authenticated application shell and the same MongoDB-backed task state. Task mutations update the other views immediately. The same routes work after a refresh in development and production.

## Required technology stack

- **Frontend:** React.js with Vite and React Router
- **Backend:** Node.js with Express.js
- **Database:** MongoDB with Mongoose

Supporting libraries include `bcryptjs`, `jsonwebtoken`, `cookie-parser` and `lucide-react`.

## Requirements

- Node.js **20.19 or newer**.
- npm.
- MongoDB running locally or a MongoDB Atlas connection string for persistent storage.

## Quick start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

3. In `.env`, set `MONGODB_URI` to a local MongoDB URI or Atlas connection string. Replace `JWT_SECRET` with a long, random value. **Never commit `.env` or real credentials.**

4. Start the API and frontend together:

   ```bash
   npm run dev
   ```

5. Open the Vite URL printed in the terminal (normally `http://localhost:5173`) and create an account. Vite proxies same-origin `/api` requests to Express, which listens on port `4000` by default.

### Development without MongoDB

If `MONGODB_URI` is not set, the API can use a temporary in-memory store in non-production mode. That data is lost when the server restarts. This fallback is disabled in production; deployed use requires MongoDB.

### Run frontend and API separately

```bash
# Terminal 1 — Express API
npm run dev:api

# Terminal 2 — React/Vite frontend
npm run dev:web
```

### Production build

```bash
npm run build
NODE_ENV=production npm start
```

The production Express process serves `dist/` and provides the SPA fallback needed for direct visits and refreshes at paths such as `/calendar` and `/completed`. Production requires both `MONGODB_URI` and `JWT_SECRET`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | For persistent storage and production | MongoDB local or Atlas connection string. |
| `JWT_SECRET` | In production | Long, unique random secret used to sign sessions. A temporary random secret is generated locally if omitted in development. |
| `PORT` | No | Express port; defaults to `4000`. |
| `NODE_ENV` | No | Set to `production` for a deployed build. |

`.env.example` contains placeholders only. Do not put a real database password, token, signing secret or other credential in source control.

## Project structure

```text
.
├── index.html
├── src/
│   ├── App.jsx                 # Shared session/task state and page routes
│   ├── api.js                  # Same-origin API client and error handling
│   ├── main.jsx                # React entry point and BrowserRouter
│   ├── styles.css              # Base layout, responsive styles and motion
│   ├── theme.css               # Plum/lavender theme and design tokens
│   ├── components/             # Sidebar, topbar, task lists/dialogs, quote and calendar grid
│   ├── pages/                  # Auth, overview, calendar, task views and profile
│   └── utils/
│       ├── routes.js           # Addressable application paths
│       ├── taskUtils.js        # Task date, completion, priority and sorting helpers
│       ├── calendarUtils.js    # Local-date keys, month grid and due-date helpers
│       └── dailyQuotes.js      # Original date-stable daily-note collection
├── docs/screenshots/           # Desktop and mobile UI captures
├── server/
│   ├── app.js                  # Express middleware, SPA fallback and API registration
│   ├── index.js                # Environment setup, DB connection and server startup
│   ├── db.js                   # MongoDB connection
│   ├── store.js                # MongoDB data access (development-only memory fallback)
│   ├── models/                 # User and Task schemas
│   ├── middleware/auth.js      # Signed-cookie verification and route protection
│   ├── controllers/            # Auth, task and profile request handlers
│   ├── routes/                 # Express route definitions
│   └── tests/security.test.js  # API, account and task-isolation tests
├── .env.example
├── .gitignore
└── README.md
```

## API overview

All endpoints are same-origin under `/api`. Authenticated routes use the `daymark_session` HTTP-only cookie; browser JavaScript never reads the JWT.

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | API health and storage mode | No |
| `POST` | `/api/auth/register` | Create an account | No |
| `POST` | `/api/auth/login` | Start a session | No |
| `POST` | `/api/auth/logout` | Clear the session cookie | No |
| `GET` | `/api/auth/me` | Restore the current session (`user: null` when signed out) | Optional |
| `GET` | `/api/tasks` | List the signed-in user's tasks | Yes |
| `POST` | `/api/tasks` | Create a task for the signed-in user | Yes |
| `GET` | `/api/tasks/:id` | Read one owned task | Yes |
| `PATCH` | `/api/tasks/:id` | Edit an owned task or its completion status | Yes |
| `DELETE` | `/api/tasks/:id` | Delete an owned task | Yes |
| `PATCH` | `/api/profile` | Update name and email | Yes |
| `PATCH` | `/api/profile/password` | Change password after checking the current password | Yes |

## Authentication, ownership and privacy

Passwords are hashed with bcrypt (12 salt rounds). A signed JWT is stored only in an `HttpOnly`, `SameSite=Lax` cookie, set `Secure` in production, and expires after seven days. The UI checks `/api/auth/me` at startup to restore a session; logout clears the cookie on the server.

Task ownership is derived exclusively from the verified session identity. The API ignores client-supplied task owner IDs. MongoDB reads, edits, completion changes and deletes query by both task ID and authenticated `userId`. A foreign task returns `404`, avoiding disclosure of whether it exists. The UI provides no sharing, assignment or administrative access.

When a task is marked complete, the API records `completedAt`; reopening it clears that timestamp. The field is serialized from the backend rather than being trusted from the browser.

## Daily notes and calendar behavior

The daily note is selected from an original 61-note collection using the user's local calendar date. It is computed rather than randomly rolled, so reloads and sessions on the same date show the same text; it moves to a different note on the next day, avoids adjacent-day repeats and cycles through the collection before repeating. Selecting a calendar date uses the same date-to-note rule.

The calendar is a view over the authenticated user's `/api/tasks` response, not a mock schedule. Tasks are grouped by their local due date. Month navigation, selected-day details, completion, reopening, edits, deletes and date-prefilled creation all use the existing protected task API and update the shared React task state.

## Verification

Run the server syntax checks, API/security tests and production frontend build:

```bash
npm run check
npm test
npm run build
npm audit
```

The security tests use two independent users and verify that a second account cannot read, edit, complete or delete the first account's task. They also verify that a forged `userId` does not change task ownership, completion timestamps are recorded/cleared, credentials are not exposed, and profile/password/logout flows work. Tests use a temporary in-memory store and do not require MongoDB.

A live browser smoke pass verified the distinct Overview, Calendar, All tasks, Today, Completed and Profile views; Today’s time-period grouping; task creation, completion, reopening and recorded completion-time display; calendar month/date selection; and the mobile sidebar at a 390-pixel viewport. The repository does not currently include a browser-test runner, so use the listed URLs for an additional manual route/refresh check after deployment.

## GitHub

The public repository is [Shrushti77/Daymark-personal-todo](https://github.com/Shrushti77/Daymark-personal-todo). To publish this project from a freshly extracted source archive, authenticate with GitHub using GitHub CLI, GitHub Desktop or SSH, then run from the project directory:

```bash
git init -b main
git add .
git commit -m "Build Daymark personal task manager"
git remote add origin https://github.com/Shrushti77/Daymark-personal-todo.git
git push -u origin main
```

If Git asks for commit author details, set your preferred name and verified or GitHub no-reply email. Review `.gitignore` before pushing. Commit `.env.example`, never `.env` or real credentials. The repository is currently empty; the first push creates its `main` branch.

## Screenshots

These captures show the running application at desktop and mobile sizes.

### Sign in and create an account

![Daymark account registration](docs/screenshots/auth-desktop.png)

### Overview

![Daymark overview with daily note, summary cards, progress and a small Today preview](docs/screenshots/dashboard-desktop.png)

![Daymark responsive overview on mobile](docs/screenshots/dashboard-mobile.png)

### Calendar

![Daymark monthly calendar with task status markers and selected-day agenda](docs/screenshots/calendar-desktop.png)

![Daymark calendar on a mobile viewport](docs/screenshots/calendar-mobile.png)

### Task pages

![All Tasks page with search, filters and sorting](docs/screenshots/tasks-desktop.png)

![Today page grouped by due-time period](docs/screenshots/tasks-today-desktop.png)

![Completed tasks with completion details and reopen actions](docs/screenshots/completed-desktop.png)

![Daymark task list on mobile](docs/screenshots/tasks-mobile.png)

### Task creation

![Daymark task creation dialog](docs/screenshots/task-dialog-desktop.png)

![Daymark task creation dialog on mobile](docs/screenshots/task-dialog-mobile.png)

### Profile and security

![Daymark profile and password settings](docs/screenshots/profile-desktop.png)
