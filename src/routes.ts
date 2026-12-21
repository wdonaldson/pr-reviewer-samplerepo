import type { Db } from './db.ts';
import { requireCustomer, type Request, type Response } from './auth.ts';
import { createOrder, type OrderLine } from './orders.ts';

export async function postOrder(db: Db, req: Request, newId: () => string): Promise<Response> {
  const customerId = requireCustomer(req);
  const { lines, discountCode } = req.body as { lines: OrderLine[]; discountCode?: string };
  const order = await createOrder(db, customerId, lines, newId(), discountCode);
  return { status: 201, body: order };
}
