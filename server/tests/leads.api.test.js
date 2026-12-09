// Lead routes that are decided before any database query runs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

let server;
let base;
const cookie = `token=${jwt.sign({ email: 'operator@example.com' }, 'test-secret')}`;

before(() => {
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api/leads`;
});
after(() => server.close());

const send = (method, path = '', body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: body && JSON.stringify(body),
  });

test('every lead route needs a login', async () => {
  for (const method of ['GET', 'POST']) {
    assert.equal((await fetch(base, { method })).status, 401);
  }
  assert.equal((await fetch(`${base}/anything`, { method: 'DELETE' })).status, 401);
});

test('dropdown options are returned', async () => {
  const res = await send('GET', '/options');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.statuses.includes('Interested'));
  assert.ok(data.sources.includes('Referral'));
});

test('creating an empty lead gives one message per field', async () => {
  const res = await send('POST', '', {});
  assert.equal(res.status, 400);
  const data = await res.json();
  for (const field of ['name', 'mobile', 'course', 'source']) assert.ok(data.errors[field], field);
});

test('an invalid mobile number is rejected', async () => {
  const res = await send('POST', '', { name: 'Asha', mobile: '123', course: 'Web', source: 'Website' });
  assert.equal(res.status, 400);
  assert.ok((await res.json()).errors.mobile);
});
