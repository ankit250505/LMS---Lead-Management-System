# API reference

Base path: `/api`. All bodies and replies are JSON.

**Authentication:** log in with `POST /api/auth/login`. The server sets an httpOnly cookie. Every other endpoint needs that cookie and answers `401` without it.

## Errors

| Status | Meaning | Body |
|---|---|---|
| 400 | Validation failed or bad id | `{ "message": "Please correct the highlighted fields", "errors": { "mobile": "Enter a valid 10-digit mobile number" } }` |
| 401 | Not logged in, or wrong login | `{ "message": "..." }` |
| 404 | Lead or follow-up not found (or deleted) | `{ "message": "Lead not found" }` |
| 409 | Duplicate mobile or email | `{ "message": "A lead with this mobile number already exists", "errors": { "mobile": "..." } }` |
| 429 | Too many failed logins | `{ "message": "Too many attempts. Try again in 15 minutes" }` |
| 500 | Unexpected server error | `{ "message": "Something went wrong" }` |

## Auth

| Method and path | Purpose | Notes |
|---|---|---|
| `POST /auth/login` | Log in | Body `{ email, password }`. Wrong email and wrong password give the same 401 message. Five failures lock that IP for 15 minutes |
| `POST /auth/logout` | Log out | Clears the cookie |
| `GET /auth/me` | Who is logged in | 401 if nobody |

## Leads

| Method and path | Purpose |
|---|---|
| `GET /leads/options` | Allowed statuses and sources, for the dropdowns |
| `GET /leads` | List leads, newest first. Optional filters below |
| `POST /leads` | Create a lead. Returns 201 |
| `GET /leads/:id` | One lead |
| `PUT /leads/:id` | Edit a lead. Writes a history row if the status changed |
| `DELETE /leads/:id` | Soft delete |

Writable fields: `name`, `mobile`, `email`, `course`, `source`, `status`. Any other field in the body is ignored.

**Filters for `GET /leads`** (all optional, combined with AND)

| Query | Matches |
|---|---|
| `q` | Part of the name, or part of the mobile number |
| `status` | Exactly that status (unknown values ignored) |
| `source` | Exactly that source (unknown values ignored) |
| `course` | Part of the course, any capitals |
| `from`, `to` | Added on or after / on or before that day (`YYYY-MM-DD`, India time) |

Example: `GET /api/leads?q=asha&status=Interested&from=2026-12-01`

**Create example**

```json
POST /api/leads
{ "name": "Asha Verma", "mobile": "+91 98765 43210", "course": "Full Stack", "source": "Referral" }
```

Returns 201 with the saved lead (`mobile` stored as `9876543210`, `status` as `New`).

## History and follow-ups of one lead

| Method and path | Purpose |
|---|---|
| `GET /leads/:id/history` | History rows, newest first |
| `POST /leads/:id/notes` | Add a note. Body `{ message }`, up to 500 characters |
| `GET /leads/:id/followups` | Follow-ups of the lead, each with a computed `overdue` |
| `POST /leads/:id/followups` | Add a follow-up. Body `{ dueDate: "YYYY-MM-DD", note? }`. The date cannot be in the past |

## Follow-ups (all leads)

| Method and path | Purpose |
|---|---|
| `GET /followups?when=` | `overdue`, `today`, `upcoming`, `done`; anything else means all pending. Each item includes the lead's name and mobile. Follow-ups of deleted leads are left out |
| `PATCH /followups/:id/done` | Mark done. Doing it twice does not write the history twice |

## Reports

| Method and path | Purpose |
|---|---|
| `GET /reports/summary` | `{ total, byStatus, conversionRate, followUps: { overdue, today } }` |
| `GET /reports/leads-over-time?period=` | `daily` (14 days), `weekly` (8 weeks) or `monthly` (6 months). Returns `{ period, buckets: [{ date, count }] }` with 0 for empty periods |
| `GET /reports/sources` | Per source: `total`, `converted`, `conversionRate` |

`conversionRate` is Converted leads divided by all leads, as a percentage with one decimal. Deleted leads are never counted.
