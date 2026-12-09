// The search and filter rules, tested without a database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFilter } from '../src/leadFilter.js';

test('no filters returns every lead that is not deleted', () => {
  assert.deepEqual(buildFilter({}), { isDeleted: false });
});

test('deleted leads are always excluded', () => {
  assert.equal(buildFilter({ q: 'asha', status: 'New' }).isDeleted, false);
});

test('the search box matches a name, ignoring case', () => {
  const [byName] = buildFilter({ q: 'asha' }).$or;
  assert.ok(byName.name.test('Asha Verma'));
  assert.ok(!byName.name.test('Rohan'));
});

test('the search box matches part of a mobile number', () => {
  const options = buildFilter({ q: '98765' }).$or;
  assert.ok(options.some((option) => option.mobile?.test('9876543210')));
});

test('a mobile number typed with +91 still matches', () => {
  const options = buildFilter({ q: '+91 98765 43210' }).$or;
  assert.ok(options.some((option) => option.mobile?.test('9876543210')));
});

test('special characters are treated as plain text', () => {
  const [byName] = buildFilter({ q: 'a.b' }).$or;
  assert.ok(byName.name.test('a.b'));
  assert.ok(!byName.name.test('axb'));
});

test('status and source are accepted only from the known lists', () => {
  assert.equal(buildFilter({ status: 'Interested' }).status, 'Interested');
  assert.equal(buildFilter({ source: 'Referral' }).source, 'Referral');
  assert.equal(buildFilter({ status: 'Maybe' }).status, undefined);
  assert.equal(buildFilter({ source: 'Telepathy' }).source, undefined);
});

test('course is a case-insensitive partial match', () => {
  assert.ok(buildFilter({ course: 'web' }).course.test('Web Development'));
});

test('a date range covers whole days in India time', () => {
  const { createdAt } = buildFilter({ from: '2026-12-01', to: '2026-12-02' });
  assert.equal(createdAt.$gte.toISOString(), '2026-11-30T18:30:00.000Z');
  assert.equal(createdAt.$lte.toISOString(), '2026-12-02T18:29:59.999Z');
});

test('an invalid date is ignored', () => {
  assert.equal(buildFilter({ from: 'yesterday', to: '2026-13-45' }).createdAt, undefined);
});

test('query values that are not plain text are ignored', () => {
  const filter = buildFilter({ q: { $ne: '' }, status: { $ne: 'New' }, course: ['a'] });
  assert.deepEqual(filter, { isDeleted: false });
});
