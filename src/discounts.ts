import type { Db } from './db.ts';
import { HttpError } from './auth.ts';
import type { Cents } from './money.ts';

export interface DiscountCode {
  code: string;
  percent: number;
  maxUses: number;
  uses: number;
  expiresAt: number;
}

export async function findDiscount(db: Db, code: string): Promise<DiscountCode | undefined> {
  const rows = await db.query('SELECT code, percent, max_uses, uses, expires_at FROM discount_codes WHERE code = ?', [code.trim().toUpperCase()]);
  const r = rows[0];
  if (r === undefined) return undefined;
  return { code: String(r['code']), percent: Number(r['percent']), maxUses: Number(r['max_uses']), uses: Number(r['uses']), expiresAt: Number(r['expires_at']) };
}

/** Takes the discount off the amount and counts one use of the code. */
export async function applyDiscount(db: Db, amount: Cents, code: string, now: number): Promise<Cents> {
  const discount = await findDiscount(db, code);
  if (discount === undefined) throw new HttpError(400, 'Unknown discount code');
  if (now >= discount.expiresAt) throw new HttpError(400, 'This discount code has expired');
  if (discount.uses > discount.maxUses) throw new HttpError(400, 'This discount code has been used up');

  db.query('UPDATE discount_codes SET uses = uses + 1 WHERE code = ?', [discount.code]);
  return amount - amount * (discount.percent / 100);
}
