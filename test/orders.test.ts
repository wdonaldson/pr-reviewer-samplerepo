import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HttpError } from '../src/server/auth.js';
import { cancelOrder, createOrder, orderTotalCents, parseQuantity } from '../src/server/orders.js';
import { fakeDb } from './fake-db.js';

const ana = { id: 'cus_1', role: 'customer' } as const;

test('a quantity is a whole number from 1 to 999', () => {
  assert.equal(parseQuantity('3'), 3);
  assert.throws(() => parseQuantity(0), HttpError);
  assert.throws(() => parseQuantity(1.5), HttpError);
  assert.throws(() => parseQuantity(1000), HttpError);
});

test('an order total adds every line', () => {
  assert.equal(orderTotalCents({ lines: [{ sku: 'a', quantity: 2, unitPriceCents: 250 }, { sku: 'b', quantity: 1, unitPriceCents: 99 }] }), 599);
});

test('a new order and its lines are written together', async () => {
  const db = fakeDb({ 'FROM products': [{ price_cents: 100 }] });
  await createOrder(db, ana, { lines: [{ sku: 'a', quantity: 1 }] });
  assert.equal(db.statements.filter((s) => s.sql.startsWith('INSERT')).length, 2);
});

test('an order of someone else cannot be cancelled', async () => {
  const db = fakeDb();
  await assert.rejects(cancelOrder(db, ana, 'ord_x'), HttpError);
});
