import test from 'node:test';
import assert from 'node:assert/strict';
import { conversionRate, statusCounts, bucketKeys, fillBuckets } from '../src/reportRules.js';

// Wednesday 9 Dec 2026, 19:30 UTC = Thursday 10 Dec 01:00 IST
const now = new Date('2026-12-09T19:30:00Z');

test('conversionRate handles zero leads and rounds to one decimal', () => {
  assert.equal(conversionRate(0, 0), 0);
  assert.equal(conversionRate(1, 3), 33.3);
  assert.equal(conversionRate(5, 5), 100);
});

test('statusCounts includes every status, even with no leads', () => {
  const result = statusCounts([{ _id: 'New', n: 4 }, { _id: 'Weird', n: 9 }], ['New', 'Lost']);
  assert.deepEqual(result, { New: 4, Lost: 0 });
});

test('daily buckets end on today in India time', () => {
  const keys = bucketKeys('daily', now);
  assert.equal(keys.length, 14);
  assert.equal(keys.at(-1), '2026-12-10');
  assert.equal(keys[0], '2026-11-27');
});

test('weekly buckets start on Mondays', () => {
  const keys = bucketKeys('weekly', now);
  assert.equal(keys.length, 8);
  assert.equal(keys.at(-1), '2026-12-07'); // Monday of the current week
  assert.equal(new Date(keys[0]).getUTCDay(), 1);
});

test('monthly buckets are the 1st of each month', () => {
  const keys = bucketKeys('monthly', now);
  assert.equal(keys.length, 6);
  assert.equal(keys.at(-1), '2026-12-01');
  assert.equal(keys[0], '2026-07-01');
});

test('fillBuckets puts 0 where there were no leads', () => {
  const filled = fillBuckets(['2026-12-09', '2026-12-10'], [{ _id: '2026-12-10', n: 2 }]);
  assert.deepEqual(filled, [{ date: '2026-12-09', count: 0 }, { date: '2026-12-10', count: 2 }]);
});
