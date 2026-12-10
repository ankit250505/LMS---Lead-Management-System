# Test cases and report

How to use this file: run each manual case on the running app, write **Pass** or **Fail** in the *Result* column, and save a screenshot named after the case ID (for example `TC-12.png`) in `docs/screenshots/`.

Run the app first (`npm run dev` in `server` and in `client`) and log in with the operator account from `server/.env`.

## 1. Automated tests (39)

Run with `npm test` in `server/`. None of them need the database.

| File | Tests | What it covers |
|---|---|---|
| `api.test.js` | 6 | Login validation, wrong credentials, lock after repeated failures, session check, logout |
| `lead.model.test.js` | 7 | Required fields, mobile normalisation and format, email format, status and source lists |
| `leads.api.test.js` | 4 | Lead routes need a login, dropdown options, per-field error messages, invalid mobile |
| `leadFilter.test.js` | 11 | Search, status, source, course, date range in IST, regex escaping, non-text values ignored |
| `followUpRules.test.js` | 5 | IST day boundary, overdue rule, follow-up filters, date parsing |
| `reportRules.test.js` | 6 | Conversion rate, zero-filled status counts, daily/weekly/monthly buckets |

Result: 39 passed, 0 failed (date: 09-12-2026 ).

## 2. Manual test cases

### Login and session

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-01 | Open the app while logged out | Redirected to the login page | |
| TC-02 | Log in with the correct email and password | Dashboard opens | |
| TC-03 | Log in with a wrong password | "Invalid email or password" | |
| TC-04 | Log in with a wrong email and a correct password | The same message as TC-03 | |
| TC-05 | Submit the form with empty fields | "Email and password are required" | |
| TC-06 | Enter a wrong password 5 times | "Too many attempts. Try again in 15 minutes" | |
| TC-07 | Log in, refresh the page | Still logged in | |
| TC-08 | Click Log out, then press Back | Login page, not the dashboard | |
| TC-09 | While logged out, open `/leads` directly | Redirected to login | |
| TC-10 | While logged out, call `GET /api/leads` (Postman) | 401 | |

### Lead management

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-11 | Add a lead with all fields valid | Saved; appears at the top of the list | |
| TC-12 | Add a lead with every field empty | A message under each required field; nothing saved | |
| TC-13 | Enter mobile `12345` | "Enter a valid 10-digit mobile number" | |
| TC-14 | Enter mobile `+91 98765 43210` | Saved as `9876543210` | |  
| TC-15 | Enter email `abc` | "Enter a valid email address" | |
| TC-16 | Leave email empty | Saved without an email | | 
| TC-17 | Add a second lead with the same mobile | "A lead with this mobile number already exists" | |
| TC-18 | Add a second lead with the same email | A duplicate-email message | |
| TC-19 | Edit a lead and change the course | Change shows in the list | |
| TC-20 | Edit a lead and give it another lead's mobile | Duplicate message; original unchanged | |
| TC-21 | Delete a lead and confirm | Lead disappears from the list | |
| TC-22 | Cancel the delete confirmation | Lead stays | |
| TC-23 | Re-add a lead with the mobile of a deleted lead | Saved (deleted leads don't block duplicates) | |
| TC-24 | Stop the server, then open Leads | A clear error message, not a blank page | |

### Search and filtering

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-25 | Search part of a name, in different capitals | Matching leads only | |
| TC-26 | Search part of a mobile number | Matching leads only | |
| TC-27 | Search `(` or `.*` | No error; sensible result | |
| TC-28 | Choose a status | Only that status | |
| TC-29 | Choose a status and a source | Only leads matching both | |
| TC-30 | Enter part of a course | Matching leads only | |
| TC-31 | Set "Added from" to tomorrow | "No leads match these filters." | |
| TC-32 | Set from and to to today | Leads added today | |
| TC-33 | Click Reset | All leads again | |

### Follow-ups and history

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-34 | Add a follow-up for tomorrow | Listed under the lead and in Follow-ups > Upcoming | |
| TC-35 | Add a follow-up for yesterday | "The date cannot be in the past" | |
| TC-36 | Add a follow-up with no date | "Choose a valid date" | |
| TC-37 | Click Mark done | Shows Done; moves to the Done tab | |
| TC-38 | Set a follow-up's date to the past in Atlas | Shows Overdue; counted on the dashboard | |
| TC-39 | Save an empty note | "Write something first" | |
| TC-40 | Save a note | Appears in History with a time | |
| TC-41 | Change a lead's status and save | History: "Status changed from X to Y" | |
| TC-42 | Edit a lead without changing its status | No new History row | |
| TC-43 | Delete a lead that has a follow-up | The follow-up disappears from the Follow-ups page | |

### Dashboard and reports

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-44 | Open the dashboard | Total, conversion %, today and overdue counts, five status counts | |
| TC-45 | Mark a lead Converted and reload | Converted count and conversion % go up | |
| TC-46 | With no leads, open the dashboard | All zeros; conversion 0%, not NaN | |
| TC-47 | Open Reports and switch Daily / Weekly / Monthly | Three bar charts; days with no leads show 0 | |
| TC-48 | Check Lead sources | One row per source; totals match the leads list | |
| TC-49 | Delete a lead and reload the dashboard | Total drops by one | |

### Responsive layout (browser device mode, 375px wide)

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-50 | Open every page | No sideways scroll on the whole page | |
| TC-51 | Open Leads | Leads show as cards | |
| TC-52 | Open Leads at about 800px | Still cards | |
| TC-53 | Open Leads at 1200px | A table | |
| TC-54 | Open Reports | The chart scrolls inside its own box | |

### Security checks (Postman)

| ID | Steps | Expected | Result |
|---|---|---|---|
| TC-55 | `POST /api/leads` with `{"isDeleted": true, ...valid fields}` | Lead is created and still visible (extra field ignored) | |
| TC-56 | `GET /api/leads?status[$ne]=New` | Not treated as a database operator; no error | |
| TC-57 | `GET /api/leads/abc` | 400, not a server crash | |
| TC-58 | `GET /api/reports/leads-over-time?period=toString` | Daily data, no error | |

## 3. Summary (fill in at the end)

| Area | Cases | Passed | Failed |
|---|---|---|---|
| Login and session | 10 | | |
| Lead management | 14 | | |
| Search and filtering | 9 | | |
| Follow-ups and history | 10 | | |
| Dashboard and reports | 6 | | |
| Responsive layout | 5 | | |
| Security checks | 4 | | |
| **Total** | **58** | | |

Defects found and how they were fixed:

| # | Defect | Fix |
|---|---|---|
| | | |
