import type { Db, Row } from './db.js';
import type { Order, OrderLine, OrderStatus } from './types.js';

export function toOrder(row: Row, lines: OrderLine[]): Order {
  return {
    id: String(row['id']),
    customerId: String(row['customer_id']),
    status: row['status'] as OrderStatus,
    note: String(row['note'] ?? ''),
    lines,
    createdAt: String(row['created_at']),
  };
}

export async function linesOf(db: Db, orderId: string): Promise<OrderLine[]> {
  const rows = await db.query('SELECT sku, quantity, unit_price_cents FROM order_lines WHERE order_id = ? ORDER BY position', [orderId]);
  return rows.map((r) => ({ sku: String(r['sku']), quantity: Number(r['quantity']), unitPriceCents: Number(r['unit_price_cents']) }));
}
