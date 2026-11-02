import { requireUser } from './auth.js';
import type { Db } from './db.js';
import { route, type Route } from './http.js';
import { invoiceLines, invoiceTotalCents } from './invoices.js';
import { getOwnedOrder } from './orders.js';
import { listCustomersForStaff } from './staff.js';

export function buildStaffRoutes(db: Db): Route[] {
  return [
    route('GET', '/api/orders/:id/invoice', async (req, p) => {
      const order = await getOwnedOrder(db, requireUser(req), p['id'] ?? '');
      const lines = await invoiceLines(db, order.id);
      return { orderId: order.id, totalCents: invoiceTotalCents(lines), lines };
    }),
    route('GET', '/api/staff/customers', async (req) => listCustomersForStaff(db, requireUser(req))),
  ];
}
