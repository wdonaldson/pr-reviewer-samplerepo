import type { Db } from './db.js';
import { addCents, lineTotalCents } from './money.js';

export interface InvoiceLineRow {
  sku: string;
  quantity: number;
  unitPriceCents: number;
}

export async function invoiceLines(db: Db, orderId: string): Promise<InvoiceLineRow[]> {
  const rows = await db.query('SELECT sku, quantity, unit_price_cents FROM order_lines WHERE order_id = ? ORDER BY position', [orderId]);
  return rows.map((r) => ({ sku: String(r['sku']), quantity: Number(r['quantity']), unitPriceCents: Number(r['unit_price_cents']) }));
}

export function invoiceTotalCents(lines: InvoiceLineRow[]): number {
  return addCents(...lines.map((l) => lineTotalCents(l.quantity, l.unitPriceCents)));
}
