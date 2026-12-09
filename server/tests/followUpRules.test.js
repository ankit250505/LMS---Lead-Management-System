import test from 'node:test';
import assert from 'node:assert/strict';
import { startOfDayIST, isOverdue, buildFollowUpFilter, parseDueDate } from '../src/followUpRules.js';

// 10 Dec 2026, 01:00 IST = 9 Dec 19:30 UTC (the UTC date is still the 9th!)
const now = new Date('2026-12-09T19:30:00Z');

test('startOfDayIST uses the Indian calendar day, not the UTC day', () => {
  assert.equal(startOfDayIST(now).toISOString(), '2026-12-09T18:30:00.000Z');
});

test('a follow-up due yesterday is overdue; due today is not', () => {
  assert.equal(isOverdue({ done: false, dueDate: parseDueDate('2026-12-09') }, now), true);
  assert.equal(isOverdue({ done: false, dueDate: parseDueDate('2026-12-10') }, now), false);
});

test('a finished follow-up is never overdue', () => {
  assert.equal(isOverdue({ done: true, dueDate: parseDueDate('2026-01-01') }, now), false);
});

test('filter: overdue, today, upcoming, done and default', () => {
  assert.equal(buildFollowUpFilter('overdue', now).dueDate.$lt.toISOString(), '2026-12-09T18:30:00.000Z');
  assert.deepEqual(Object.keys(buildFollowUpFilter('today', now).dueDate), ['$gte', '$lt']);
  assert.ok(buildFollowUpFilter('upcoming', now).dueDate.$gte);
  assert.deepEqual(buildFollowUpFilter('done', now), { done: true });
  assert.deepEqual(buildFollowUpFilter('whatever', now), { done: false });
  assert.deepEqual(buildFollowUpFilter(undefined, now), { done: false });
});

test('parseDueDate accepts only YYYY-MM-DD', () => {
  assert.ok(parseDueDate('2026-12-10') instanceof Date);
  assert.equal(parseDueDate('10/12/2026'), null);
  assert.equal(parseDueDate('2026-13-45'), null);
  assert.equal(parseDueDate({ $gt: '' }), null);
  assert.equal(parseDueDate(undefined), null);
});
