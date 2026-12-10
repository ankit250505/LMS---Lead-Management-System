# Database schema

MongoDB database `lms`. Mongoose creates the collections and indexes automatically when the server starts.

```
operators            leads  <-----------  followups
(1 login account)      ^      lead (id)     lead, dueDate, note, done
                       |
                       +-----------------  activities
                          lead (id)         lead, type, message
```

A lead owns many follow-ups and many history rows. They point to the lead by its `_id`.

## operators

The single authorised user, created by `npm run seed`. There is no registration route.

| Field | Notes |
|---|---|
| email | Required, unique, lowercase |
| passwordHash | Required. A bcrypt hash, never the plain password |

## leads

| Field | Type | Rules |
|---|---|---|
| name | String | Required, 2 to 100 characters, trimmed |
| mobile | String | Required. Spaces, dashes and a leading +91 or 0 are removed, then it must be 10 digits starting 6 to 9 |
| email | String | Optional, lowercase, valid format. Empty is stored as missing |
| course | String | Required, up to 100 characters |
| source | String | Required: Website, Walk-in, Referral, Social Media, Phone Call, Advertisement, Other |
| status | String | New (default), Contacted, Interested, Converted, Lost |
| isDeleted | Boolean | Default false. Deleting sets true; the row is kept |
| createdAt, updatedAt | Date | Added automatically |

**Indexes**

| Index | Purpose |
|---|---|
| `mobile`, unique, only where `isDeleted: false` | Duplicate detection that is safe when two requests arrive together; a deleted lead's number can be reused |
| `email`, unique, only where `isDeleted: false` and email is a string | Same for email; leads with no email do not clash |

## followups

| Field | Type | Rules |
|---|---|---|
| lead | ObjectId | Required, refers to a lead, indexed |
| dueDate | Date | Required. The start of the due day in IST. Cannot be in the past when created |
| note | String | Optional, up to 300 characters |
| done | Boolean | Default false |
| completedAt | Date | Set when marked done |
| createdAt, updatedAt | Date | Added automatically |

"Overdue" is not stored. It is true when `done` is false and `dueDate` is before the start of today (IST).

## activities (lead history)

Rows are only ever added, never edited, so the history is a reliable record.

| Field | Type | Rules |
|---|---|---|
| lead | ObjectId | Required, refers to a lead, indexed |
| type | String | created, status_change, note, followup_added, followup_done |
| message | String | Required, up to 500 characters |
| createdAt | Date | Added automatically |

Status changes, lead creation and follow-up events are written by the server. Only `note` rows are typed by the operator.
