// Pure date rules for follow-ups (no database), so they are easy to test.
// A follow-up is due on a whole calendar day in India time (IST, UTC+5:30).

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Midnight (start) of the IST day that contains `now`
export function startOfDayIST(now = new Date()) {
  const shifted = now.getTime() + IST_OFFSET_MS;
  return new Date(Math.floor(shifted / DAY_MS) * DAY_MS - IST_OFFSET_MS);
}

// Overdue = not done, and its due day is before today
export function isOverdue(followUp, now = new Date()) {
  return !followUp.done && new Date(followUp.dueDate) < startOfDayIST(now);
}

// Turns ?when=overdue|today|upcoming|done into a database filter.
// Anything else (or no value) means "pending", i.e. not done yet.
export function buildFollowUpFilter(when, now = new Date()) {
  const today = startOfDayIST(now);
  const tomorrow = new Date(today.getTime() + DAY_MS);

  switch (when) {
    case 'overdue':
      return { done: false, dueDate: { $lt: today } };
    case 'today':
      return { done: false, dueDate: { $gte: today, $lt: tomorrow } };
    case 'upcoming':
      return { done: false, dueDate: { $gte: tomorrow } };
    case 'done':
      return { done: true };
    default:
      return { done: false };
  }
}

// "2026-12-10" -> start of that day in IST. Returns null for anything else.
export function parseDueDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date;
}
