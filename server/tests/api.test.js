// These tests need no database: every request is rejected before a query runs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';

let server;
let base;

before(() => {
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
});
after(() => server.close());

const login = (body) =>
  fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });

test('protected route rejects a request with no cookie', async () => {
  const res = await fetch(`${base}/leads`);
  assert.equal(res.status, 401);
});

test('protected route rejects a token signed with another secret', async () => {
  const token = jwt.sign({ id: '1' }, 'wrong-secret');
  const res = await fetch(`${base}/auth/me`, { headers: { Cookie: `token=${token}` } });
  assert.equal(res.status, 401);
});

test('a valid token is accepted', async () => {
  const token = jwt.sign({ email: 'operator@example.com' }, 'test-secret');
  const res = await fetch(`${base}/auth/me`, { headers: { Cookie: `token=${token}` } });
  assert.equal(res.status, 200);
});

test('login needs both fields', async () => {
  const res = await login(JSON.stringify({ email: 'operator@example.com' }));
  assert.equal(res.status, 400);
});

test('login rejects an injected query object', async () => {
  const res = await login(JSON.stringify({ email: { $ne: null }, password: 'x' }));
  assert.equal(res.status, 400);
});

test('broken JSON returns 400, not a server error', async () => {
  const res = await login('{bad');
  assert.equal(res.status, 400);
});
