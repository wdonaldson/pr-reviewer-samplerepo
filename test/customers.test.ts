import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HttpError } from '../src/server/auth.js';
import { getCustomer } from '../src/server/customers.js';
import { maskEmail } from '../src/server/logger.js';
import { fakeDb } from './fake-db.js';

const row = { id: 'cus_1', name: 'Test Customer', email: 'test.customer@example.com', phone: '555-0100' };
const owner = { id: 'cus_1', role: 'customer' } as const;
const stranger = { id: 'cus_2', role: 'customer' } as const;
const staff = { id: 'stf_1', role: 'staff' } as const;

test('a customer can read their own record', async () => {
  const db = fakeDb({ 'FROM customers': [row] });
  const found = await getCustomer(db, owner, 'cus_1');
  assert.equal(found.name, 'Test Customer');
  assert.equal(found.email, 'test.customer@example.com');
});

test('a customer cannot read the record of someone else', async () => {
  const db = fakeDb({ 'FROM customers': [row] });
  await assert.rejects(getCustomer(db, stranger, 'cus_1'), (e: unknown) => e instanceof HttpError && e.status === 404);
  assert.equal(db.statements.length, 0);
});

test('staff can read any record', async () => {
  const db = fakeDb({ 'FROM customers': [row] });
  assert.equal((await getCustomer(db, staff, 'cus_1')).id, 'cus_1');
});

test('a missing customer is a 404', async () => {
  const db = fakeDb();
  await assert.rejects(getCustomer(db, staff, 'cus_9'), (e: unknown) => e instanceof HttpError && e.status === 404);
});

test('an email is masked to its first letter and its host', () => {
  assert.equal(maskEmail('test.customer@example.com'), 't***@example.com');
  assert.equal(maskEmail('a@example.com'), 'a***@example.com');
});

test('the token of a test session is a plain string', () => {
  const token = 'test-session-token';
  assert.equal(token.startsWith('test-'), true);
});
