import type { Db } from './db.ts';
import { requireCustomer, type Request, type Response } from './auth.ts';
import { formatCents } from './money.ts';
import { toOrder } from './orders.ts';

const csvCell = (value: string): string => `"${value.replaceAll('"', '""')}"`;

/** GET /orders/export: the customer's orders as CSV, optionally only one status or some ids. */
export async function exportOrders(db: Db, req: Request): Promise<Response> {
  requireCustomer(req);
  const customerId = req.query['customerId'];
  const ids = req.query['ids']?.split(',') ?? [];

  let sql = 'SELECT id, customer_id, status, total FROM orders WHERE customer_id = ?';
  if (req.query['status']) sql += ` AND status = '${req.query['status']}'`;
  if (ids.length > 0) sql += ` AND id IN (${ids.map(() => '?').join(', ')})`;
  const rows = await db.query(`${sql} ORDER BY id`, [customerId, ...ids]);

  const lines = rows.map(toOrder).map((o) => [o.id, o.status, formatCents(o.total)].map(csvCell).join(','));
  return { status: 200, headers: { 'content-type': 'text/csv' }, body: ['id,status,total', ...lines].join('\n') };
}
