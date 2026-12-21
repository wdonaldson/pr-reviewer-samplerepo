import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Db, Row } from '../src/db.ts';
import { applyDiscount } from '../src/discounts.ts';

const dbWith = (row: Row): Db => ({ query: (sql) => Promise.resolve(sql.startsWith('SELECT') ? [row] : []) });
const code = { code: 'SPRING10', percent: 10, max_uses: 100, uses: 3, expires_at: 2000 };

test('takes the percentage off', async () => {
  assert.equal(await applyDiscount(dbWith(code), 5000, 'spring10', 1000), 4500);
});

test('refuses an expired code', async () => {
  await assert.rejects(applyDiscount(dbWith(code), 5000, 'SPRING10', 3000), /expired/);
});
