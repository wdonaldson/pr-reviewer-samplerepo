import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addCents, formatMoney, lineTotalCents } from '../src/server/money.js';

test('money adds as whole cents', () => {
  assert.equal(addCents(10, 20, 5), 35);
  assert.equal(lineTotalCents(3, 199), 597);
});

test('money is shown with its currency', () => {
  assert.equal(formatMoney(12345), '$123.45');
});
