import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Db } from '../src/db.ts';
import { createOrder, subtotal } from '../src/orders.ts';

const fakeDb = (): Db & { calls: string[] } => {
  const calls: string[] = [];
  return { calls, query: (sql) => (calls.push(sql), Promise.resolve([])) };
};

test('subtotal adds the lines', () => {
  assert.equal(subtotal([{ sku: 'a', quantity: 2, unitPrice: 250 }, { sku: 'b', quantity: 1, unitPrice: 99 }]), 599);
});

test('createOrder stores the order', async () => {
  const db = fakeDb();
  const order = await createOrder(db, 'c1', [{ sku: 'a', quantity: 1, unitPrice: 500 }], 'o1');
  assert.equal(order.total, 500);
  assert.equal(db.calls.length, 1);
});
