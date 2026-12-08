# Lead Management System

A web app for a single operator to record, track and follow up on leads.

**Stack:** React (Vite), Tailwind CSS, Express, MongoDB (Mongoose).

## Setup

You need Node.js 20.19 or newer and a MongoDB database (MongoDB Atlas or a local server).

1. In `server/`, copy `.env.example` to `.env` and fill in your values.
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

## Tests

```
cd server
npm test
```

## Progress

- [x] Login and authentication
- [ ] Lead management
- [ ] Search and filtering
- [ ] Follow-ups and history
- [ ] Dashboard and reports

## AI assistance

Built with help from an AI assistant (Claude).
