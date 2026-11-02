import type { Db, Row } from './db.js';

/** Every order, for the monthly finance export. */
export async function exportOrders(db: Db): Promise<Row[]> {
  return db.query('SELECT id, customer_id, status, created_at FROM orders ORDER BY created_at');
}
