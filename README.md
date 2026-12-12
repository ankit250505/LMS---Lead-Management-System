# Lead Management System

A web app for a single authorised operator to record, track and follow up on leads.

**Stack:** React 19 (Vite), Tailwind CSS, Node.js + Express 5, MongoDB (Mongoose).

## Demo video

- [Watch the walkthrough (Google Drive)](https://drive.google.com/file/d/1DxSoJWF4x7ayYdX2f82Hjhy_4seHG6Qf/view?usp=sharing)

## Features

- **Login:** one operator account, password stored as a bcrypt hash, session in an httpOnly cookie, temporary lock after repeated failed attempts.
- **Lead management:** add, view, edit and delete leads, with validation and duplicate detection (mobile number and email).
- **Search and filtering:** by name or mobile, status, source, course and date range.
- **Follow-ups:** schedule a follow-up per lead, mark it done, see overdue / today / upcoming.
- **Lead history:** every status change, note and follow-up is recorded with a time.
- **Dashboard and reports:** counts per status, conversion rate, daily / weekly / monthly new leads, source analysis.
- **Responsive:** cards on phones and tablets, a table on large screens.

## Setup

**You need:** Node.js 20.19 or newer, and a MongoDB database (a free MongoDB Atlas cluster or a local MongoDB).

### 1. Get the code

```
git clone https://github.com/ankit250505/LMS---Lead-Management-System.git
cd LMS---Lead-Management-System
```

### 2. Create a database

Choose one:

**Option A: MongoDB Atlas (free)**

1. Create a free cluster at https://www.mongodb.com/atlas.
2. Under *Database Access*, add a database user with a password (letters and numbers are easiest).
3. Under *Network Access*, add your current IP address.
4. Click *Connect* > *Drivers* and copy the connection string. It looks like:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/`
5. Put your user and password into it, and add the database name `lms` at the end:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/lms`

**Option B: local MongoDB**

Install MongoDB Community Server and use `mongodb://localhost:27017/lms`.

### 3. Configure the server

In `server/`, copy `.env.example` to `.env` and fill in your own values:

| Variable | Meaning | Example |
|---|---|---|
| `PORT` | Port for the API | `5000` |
| `MONGO_URI` | Your database connection string from step 2 | `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/lms` |
| `JWT_SECRET` | A long random string used to sign login tokens | any 32+ random characters |
| `OPERATOR_EMAIL` | The email you will log in with | `operator@example.com` |
| `OPERATOR_PASSWORD` | The password you will log in with (8 or more characters) | choose your own |

`.env` holds secrets and is not committed to the repository.

### 4. Start the API

```
cd server
npm install
npm run seed
npm run dev
```

`npm run seed` creates the operator account from your `.env`. Run it once on a new database. The server is running when it prints `MongoDB connected` and `API running`.

### 5. Start the web app

In a second terminal:

```
cd client
npm install
npm run dev
```

### 6. Open the app

Go to http://localhost:5173 and log in with `OPERATOR_EMAIL` and `OPERATOR_PASSWORD`.

### Troubleshooting

| Message | Cause and fix |
|---|---|
| `querySrv ENOTFOUND CLUSTER.mongodb.net` | `.env` still has the placeholder. Fill in `MONGO_URI`. |
| `bad auth` / `Authentication failed` | The user or password in `MONGO_URI` is wrong. |
| `SSL alert` or server selection timeout (Atlas) | Your IP is not on the *Network Access* list. |
| Login page cannot reach the server | The API is not running. Start it in `server/`. |
| `Invalid email or password` | Run `npm run seed` again, then log in with the values in `.env`. |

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

