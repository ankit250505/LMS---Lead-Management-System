// Pure helpers for the dashboard and reports (no database), so they are easy to test.
// The database does the counting; these only shape the numbers.

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const PERIODS = {
  daily: { unit: 'day', count: 14 },
  weekly: { unit: 'week', count: 8 },
  monthly: { unit: 'month', count: 6 },
};

// Percentage with one decimal; 0 leads means 0%, never NaN
export function conversionRate(converted, total) {
  if (!total) return 0;
  return Math.round((converted / total) * 1000) / 10;
}

// [{ _id: 'New', n: 3 }] -> { New: 3, Contacted: 0, ... } (every status present)
export function statusCounts(rows, statuses) {
  const counts = Object.fromEntries(statuses.map((s) => [s, 0]));
  for (const row of rows) if (Object.hasOwn(counts, row._id)) counts[row._id] = row.n;
  return counts;
}

// The calendar dates (YYYY-MM-DD, IST) of the last N buckets, oldest first.
// Day = each day, week = each Monday, month = the 1st of each month.
export function bucketKeys(period, now = new Date()) {
  const { unit, count } = PERIODS[period];
  const t = new Date(now.getTime() + IST_OFFSET_MS); // read the IST calendar with UTC getters
  const [y, m, d] = [t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()];
  const sinceMonday = (t.getUTCDay() + 6) % 7;

  const keys = [];
  for (let i = count - 1; i >= 0; i--) {
    const date =
      unit === 'day' ? Date.UTC(y, m, d - i)
      : unit === 'week' ? Date.UTC(y, m, d - sinceMonday - 7 * i)
      : Date.UTC(y, m - i, 1);
    keys.push(new Date(date).toISOString().slice(0, 10));
  }
  return keys;
}

// Gives every bucket a count, 0 where no leads were added
export function fillBuckets(keys, rows) {
  const byKey = new Map(rows.map((row) => [row._id, row.n]));
  return keys.map((date) => ({ date, count: byKey.get(date) ?? 0 }));
}
