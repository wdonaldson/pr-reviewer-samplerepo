import type { Db } from './db.ts';
import type { Cents } from './money.ts';

export interface OrderLine {
  sku: string;
  quantity: number;
  unitPrice: Cents;
}

export interface Order {
  id: string;
  customerId: string;
  status: string;
  total: Cents;
}

export const subtotal = (lines: readonly OrderLine[]): Cents => lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);

export async function createOrder(db: Db, customerId: string, lines: readonly OrderLine[], id: string): Promise<Order> {
  const order: Order = { id, customerId, status: 'open', total: subtotal(lines) };
  await db.query('INSERT INTO orders (id, customer_id, status, total) VALUES (?, ?, ?, ?)', [order.id, order.customerId, order.status, order.total]);
  return order;
}

/** The customer's order, or null when there is none with that id. */
export async function findOrder(db: Db, customerId: string, id: string): Promise<Order | null> {
  const rows = await db.query('SELECT id, customer_id, status, total FROM orders WHERE id = ? AND customer_id = ?', [id, customerId]);
  if (rows.length === 0) return null;
  return toOrder(rows[0]!);
}

export const toOrder = (r: Record<string, unknown>): Order => ({
  id: String(r['id']),
  customerId: String(r['customer_id']),
  status: String(r['status']),
  total: Number(r['total']),
});
