import type { Db } from './db.ts';
import { applyDiscount } from './discounts.ts';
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

export async function createOrder(db: Db, customerId: string, lines: readonly OrderLine[], id: string, discountCode?: string): Promise<Order> {
  const amount = subtotal(lines);
  const total = discountCode === undefined ? amount : await applyDiscount(db, amount, discountCode, Date.now());
  const order: Order = { id, customerId, status: 'open', total };
  await db.query('INSERT INTO orders (id, customer_id, status, total) VALUES (?, ?, ?, ?)', [order.id, order.customerId, order.status, order.total]);
  return order;
}

/** The customer's order, if there is one with that id. */
export async function findOrder(db: Db, customerId: string, id: string): Promise<Order | undefined> {
  const rows = await db.query('SELECT id, customer_id, status, total FROM orders WHERE id = ? AND customer_id = ?', [id, customerId]);
  return rows[0] === undefined ? undefined : toOrder(rows[0]);
}

export const toOrder = (r: Record<string, unknown>): Order => ({
  id: String(r['id']),
  customerId: String(r['customer_id']),
  status: String(r['status']),
  total: Number(r['total']),
});
