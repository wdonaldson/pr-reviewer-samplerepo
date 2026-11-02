import { requireUser } from './auth.js';
import { getCustomer } from './customers.js';
import type { Db } from './db.js';
import { readJson, route, type Route } from './http.js';
import { cancelOrder, createOrder, getOwnedOrder, listOrders, type NewOrder } from './orders.js';

export function buildRoutes(db: Db): Route[] {
  return [
    route('GET', '/api/orders', async (req) => listOrders(db, requireUser(req))),
    route('GET', '/api/orders/:id', async (req, p) => getOwnedOrder(db, requireUser(req), p['id'] ?? '')),
    route('POST', '/api/orders', async (req) => ({ id: await createOrder(db, requireUser(req), (await readJson(req)) as NewOrder) })),
    route('POST', '/api/orders/:id/cancel', async (req, p) => cancelOrder(db, requireUser(req), p['id'] ?? '')),
    route('GET', '/api/customers/:id', async (req, p) => getCustomer(db, requireUser(req), p['id'] ?? '')),
  ];
}
