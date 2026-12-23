import { HttpError, canViewAll, requireUser } from './auth.js';
import { exportOrders } from './admin.js';
import { getCustomer } from './customers.js';
import type { Db } from './db.js';
import { readJson, route, type Route } from './http.js';
import { addLine, cancelOrder, createOrder, getOwnedOrder, listOrders, type NewOrder } from './orders.js';
import { statementFor, refundOrder } from './refunds.js';
import { recentMine, searchAll, searchMine } from './search.js';
import type { OrderLine, User } from './types.js';

function requireStaff(req: Parameters<typeof requireUser>[0]): User {
  const user = requireUser(req);
  if (!canViewAll(user)) throw new HttpError(403, 'Staff only');
  return user;
}

export function buildRoutes(db: Db): Route[] {
  return [
    route('GET', '/api/orders', async (req) => listOrders(db, requireUser(req))),
    route('GET', '/api/orders/recent', async (req) => recentMine(db, requireUser(req))),
    route('GET', '/api/orders/search/:text', async (req, p) => searchMine(db, requireUser(req), p['text'] ?? '')),
    route('GET', '/api/orders/:id', async (req, p) => getOwnedOrder(db, requireUser(req), p['id'] ?? '')),
    route('POST', '/api/orders', async (req) => ({ id: await createOrder(db, requireUser(req), (await readJson(req)) as NewOrder) })),
    route('POST', '/api/orders/:id/lines', async (req, p) => addLine(db, requireUser(req), p['id'] ?? '', (await readJson(req)) as OrderLine)),
    route('POST', '/api/orders/:id/cancel', async (req, p) => cancelOrder(db, requireUser(req), p['id'] ?? '')),
    route('POST', '/api/orders/:id/refund', async (req, p) => refundOrder(db, requireUser(req), p['id'] ?? '')),
    route('GET', '/api/orders/:id/statement', async (req, p) => {
      requireUser(req);
      return statementFor(db, p['id'] ?? '');
    }),
    route('GET', '/api/support/search/:text', async (req, p) => {
      requireStaff(req);
      return searchAll(db, p['text'] ?? '');
    }),
    route('GET', '/api/admin/orders', async (req) => {
      requireUser(req);
      return exportOrders(db);
    }),
    route('GET', '/api/customers/:id', async (req, p) => getCustomer(db, requireUser(req), p['id'] ?? '')),
  ];
}
