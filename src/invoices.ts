import type { Db } from './db.ts';
import { HttpError, requireCustomer, type Request, type Response } from './auth.ts';
import { formatCents } from './money.ts';
import { findOrder } from './orders.ts';

export async function getInvoice(db: Db, req: Request): Promise<Response> {
  const customerId = requireCustomer(req);
  const order = await findOrder(db, customerId, req.params['orderId'] ?? '');
  if (order === null) throw new HttpError(404, 'No such order');
  return { status: 200, body: `Invoice for order ${order.id}: ${formatCents(order.total)}` };
}
