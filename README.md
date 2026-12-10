# Lead Management System

A web app for a single authorised operator to record, track and follow up on leads.

**Stack:** React 19 (Vite), Tailwind CSS, Node.js + Express 5, MongoDB (Mongoose).

## Features

- **Login:** one operator account, password stored as a bcrypt hash, session in an httpOnly cookie, temporary lock after repeated failed attempts.
- **Lead management:** add, view, edit and delete leads, with validation and duplicate detection (mobile number and email).
- **Search and filtering:** by name or mobile, status, source, course and date range.
- **Follow-ups:** schedule a follow-up per lead, mark it done, see overdue / today / upcoming.
- **Lead history:** every status change, note and follow-up is recorded with a time.
- **Dashboard and reports:** counts per status, conversion rate, daily / weekly / monthly new leads, source analysis.
- **Responsive:** cards on phones and tablets, a table on large screens.

## Setup

You need Node.js 20.19 or newer and a MongoDB database (MongoDB Atlas or a local server).

1. In `server/`, copy `.env.example` to `.env` and fill in your values (database address, a long random `JWT_SECRET`, the operator email and password). Never commit `.env`.
2. Start the API:

   ```
   cd server
   npm install
   npm run seed
   npm run dev
   ```

3. In a second terminal, start the web app:

   ```
   cd client
   npm install
   npm run dev
   ```

4. Open http://localhost:5173 and log in with the operator email and password from `.env`.

If you use MongoDB Atlas, your current IP address must be on the cluster's *Network Access* list, or the server cannot connect.

## Tests

```
cd server
npm test
```

39 automated tests (no database needed). Manual test cases and the report template are in [docs/TEST_CASES.md](docs/TEST_CASES.md).

## Documentation

- [docs/API.md](docs/API.md): every endpoint, with example requests and errors
- [docs/DATABASE.md](docs/DATABASE.md): collections, fields and indexes
- [docs/TEST_CASES.md](docs/TEST_CASES.md): automated tests and manual test cases

## Project structure

```
client/                React app
  src/pages/           Login, Dashboard, Leads, LeadForm, LeadDetail, FollowUps, Reports
  src/components/      Layout, ProtectedRoute, StatusBadge
  src/api.js           One fetch wrapper used by every page
server/
  src/models/          Operator, Lead, FollowUp, Activity
  src/routes/          auth, leads, followups, reports
  src/middleware/      requireAuth, errorHandler
  src/leadFilter.js    Turns search filters into a database query
  src/followUpRules.js Overdue and "today" rules (India time)
  src/reportRules.js   Conversion rate and report buckets
  tests/               node:test files
  scripts/             seedOperator.js
docs/                  API, database and test documentation
```

## Design decisions

- **The server is the source of truth.** Validation, duplicate checks and filtering all run on the server. The browser only shows the messages it receives.
- **Everything under `/api` except login needs a valid session.** React's route protection is only for convenience.
- **Soft delete.** Deleting a lead sets `isDeleted`, so its history is kept. Unique indexes ignore deleted leads, so a number can be reused.
- **"Overdue" is computed, not stored,** so it can never be out of date.
- **Dates use India time (IST).** A day starts at midnight IST in filters, follow-ups and reports.

## Known limitations

- A single operator account; there is no registration or role system.
- Failed-login counting is kept in memory, so it resets when the server restarts.
- No pagination on the leads list.
- Name and course searches are partial matches and do not use an index (fine for thousands of leads).

