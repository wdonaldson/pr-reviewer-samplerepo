import { HttpError } from './auth.js';
import type { Db, Row } from './db.js';
import { addCents, lineTotalCents } from './money.js';
import type { Order, OrderLine, OrderStatus, User } from './types.js';

export interface NewOrder {
  note?: string;
  lines: { sku: string; quantity: number }[];
}

function toOrder(row: Row, lines: OrderLine[]): Order {
  return {
    id: String(row['id']),
    customerId: String(row['customer_id']),
    status: row['status'] as OrderStatus,
    note: String(row['note'] ?? ''),
    lines,
    createdAt: String(row['created_at']),
  };
}

async function linesOf(db: Db, orderId: string): Promise<OrderLine[]> {
  const rows = await db.query('SELECT sku, quantity, unit_price_cents FROM order_lines WHERE order_id = ? ORDER BY position', [orderId]);
  return rows.map((r) => ({ sku: String(r['sku']), quantity: Number(r['quantity']), unitPriceCents: Number(r['unit_price_cents']) }));
}

export async function listOrders(db: Db, user: User): Promise<Order[]> {
  const rows = await db.query('SELECT id, customer_id, status, note, created_at FROM orders WHERE customer_id = ? ORDER BY created_at DESC', [user.id]);
  return Promise.all(rows.map(async (r) => toOrder(r, await linesOf(db, String(r['id'])))));
}

export async function getOwnedOrder(db: Db, user: User, id: string): Promise<Order> {
  const rows = await db.query('SELECT id, customer_id, status, note, created_at FROM orders WHERE id = ? AND customer_id = ?', [id, user.id]);
  const row = rows[0];
  if (row === undefined) throw new HttpError(404, 'No such order');
  return toOrder(row, await linesOf(db, id));
}

export function parseQuantity(value: unknown): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 999) throw new HttpError(400, 'Quantity must be a whole number from 1 to 999');
  return n;
}

export function orderTotalCents(order: Pick<Order, 'lines'>): number {
  return addCents(...order.lines.map((l) => lineTotalCents(l.quantity, l.unitPriceCents)));
}

/** The price of a product, from the catalogue and never from the request. */
export async function priceOf(db: Db, sku: string): Promise<number> {
  const rows = await db.query('SELECT price_cents FROM products WHERE sku = ?', [sku]);
  const row = rows[0];
  if (row === undefined) throw new HttpError(400, `Unknown product ${sku}`);
  return Number(row['price_cents']);
}

export async function createOrder(db: Db, user: User, input: NewOrder): Promise<string> {
  if (input.lines.length === 0) throw new HttpError(400, 'An order needs at least one line');
  const lines: OrderLine[] = [];
  for (const l of input.lines) lines.push({ sku: l.sku, quantity: parseQuantity(l.quantity), unitPriceCents: await priceOf(db, l.sku) });
  const id = `ord_${Date.now().toString(36)}`;
  await db.transaction(async (tx) => {
    await tx.execute("INSERT INTO orders (id, customer_id, status, note, created_at) VALUES (?, ?, 'open', ?, ?)", [id, user.id, input.note ?? '', new Date().toISOString()]);
    for (const [position, line] of lines.entries()) {
      await tx.execute('INSERT INTO order_lines (order_id, position, sku, quantity, unit_price_cents) VALUES (?, ?, ?, ?, ?)', [id, position, line.sku, line.quantity, line.unitPriceCents]);
    }
  });
  return id;
}

/** Adds one line to an open order of the customer. */
export async function addLine(db: Db, user: User, id: string, line: OrderLine): Promise<void> {
  const order = await getOwnedOrder(db, user, id);
  if (order.status !== 'open') throw new HttpError(409, 'Only an open order can change');
  await db.execute('INSERT INTO order_lines (order_id, position, sku, quantity, unit_price_cents) VALUES (?, ?, ?, ?, ?)', [id, order.lines.length, line.sku, parseQuantity(line.quantity), line.unitPriceCents]);
}

export async function cancelOrder(db: Db, user: User, id: string): Promise<void> {
  const order = await getOwnedOrder(db, user, id);
  if (order.status !== 'open') throw new HttpError(409, 'Only an open order can be cancelled');
  await db.execute("UPDATE orders SET status = 'cancelled' WHERE id = ? AND customer_id = ?", [id, user.id]);
}
