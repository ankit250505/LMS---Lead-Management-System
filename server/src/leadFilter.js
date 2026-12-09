import { STATUSES, SOURCES, normalizeMobile } from './models/Lead.js';

// Turns the search box and dropdowns (the URL's ?q=...&status=...) into a MongoDB filter.
// Kept separate from the route so it can be tested without a database.

// The operator's dates are India dates, so "from" and "to" are read as IST days
const IST = '+05:30';

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// Stops characters like . or ( in the search box acting as regex symbols
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseDate(value, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T${time}${IST}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function buildFilter(query = {}) {
  const filter = { isDeleted: false };

  const q = text(query.q);
  if (q) {
    // One search box: matches the name, or the digits of a mobile number
    const options = [{ name: new RegExp(escapeRegex(q), 'i') }];
    const digits = normalizeMobile(q).replace(/\D/g, '');
    if (digits) options.push({ mobile: new RegExp(escapeRegex(digits)) });
    filter.$or = options;
  }

  // Only known values are accepted; anything else is ignored
  const status = text(query.status);
  if (STATUSES.includes(status)) filter.status = status;

  const source = text(query.source);
  if (SOURCES.includes(source)) filter.source = source;

  const course = text(query.course);
  if (course) filter.course = new RegExp(escapeRegex(course), 'i');

  const from = parseDate(text(query.from), '00:00:00.000');
  const to = parseDate(text(query.to), '23:59:59.999');
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = from;
    if (to) filter.createdAt.$lte = to;
  }

  return filter;
}
