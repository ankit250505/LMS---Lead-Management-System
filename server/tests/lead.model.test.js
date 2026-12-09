// Checks the Lead rules without a database: validate() only runs the schema rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import Lead from '../src/models/Lead.js';

const valid = { name: 'Asha Verma', mobile: '9876543210', course: 'Web Development', source: 'Website' };

// Returns the validation error, or undefined when the lead is valid
const check = (data) => new Lead(data).validate().then(() => undefined, (error) => error);

test('a complete lead is valid and starts as New', async () => {
  assert.equal(await check(valid), undefined);
  const lead = new Lead(valid);
  assert.equal(lead.status, 'New');
  assert.equal(lead.isDeleted, false);
});

test('mobile numbers are normalised', () => {
  assert.equal(new Lead({ ...valid, mobile: '+91 98765-43210' }).mobile, '9876543210');
  assert.equal(new Lead({ ...valid, mobile: '098765 43210' }).mobile, '9876543210');
});

test('a short or invalid mobile number is rejected', async () => {
  assert.ok((await check({ ...valid, mobile: '12345' })).errors.mobile);
  assert.ok((await check({ ...valid, mobile: '5876543210' })).errors.mobile);
});

test('required fields are enforced', async () => {
  const error = await check({});
  for (const field of ['name', 'mobile', 'course', 'source']) assert.ok(error.errors[field], field);
});

test('email is optional but must be valid when given', async () => {
  assert.equal(await check({ ...valid, email: '' }), undefined);
  assert.equal(new Lead({ ...valid, email: '' }).email, undefined);
  assert.ok((await check({ ...valid, email: 'not-an-email' })).errors.email);
});

test('email is lowercased', () => {
  assert.equal(new Lead({ ...valid, email: ' Asha@Example.COM ' }).email, 'asha@example.com');
});

test('unknown source and status are rejected', async () => {
  assert.ok((await check({ ...valid, source: 'Telepathy' })).errors.source);
  assert.ok((await check({ ...valid, status: 'Maybe' })).errors.status);
});
