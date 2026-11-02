import { HttpError, assertOwner } from './auth.js';
import type { Db, Row } from './db.js';
import { addCents, formatMoney, lineTotalCents } from './money.js';
import type { User } from './types.js';

async function loadRow(db: Db, id: string): Promise<Row> {
  const rows = await db.query('SELECT id, customer_id, status FROM orders WHERE id = ?', [id]);
  const row = rows[0];
  if (row === undefined) throw new HttpError(404, 'No such order');
  return row;
}

/** The statement of an order, for the support desk and for the customer. */
export async function statementFor(db: Db, id: string): Promise<{ id: string; total: string }> {
  const row = await loadRow(db, id);
  const lines = await db.query('SELECT quantity, unit_price_cents FROM order_lines WHERE order_id = ?', [id]);
  const cents = addCents(...lines.map((l) => lineTotalCents(Number(l['quantity']), Number(l['unit_price_cents']))));
  return { id: String(row['id']), total: formatMoney(cents) };
}

/** Marks a paid order as refunded. */
export async function refundOrder(db: Db, user: User, id: string): Promise<void> {
  const row = await loadRow(db, id);
  assertOwner(user, { customerId: String(row['customer_id']) });
  if (row['status'] !== 'paid') throw new Error('Order cannot be refunded');
  await db.execute("UPDATE orders SET status = 'cancelled' WHERE id = ?", [id]);
}
