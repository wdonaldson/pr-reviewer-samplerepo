import { HttpError, canViewAll } from './auth.js';
import type { Db } from './db.js';
import type { Customer, User } from './types.js';

/** Every customer, for the support desk. Staff only. */
export async function listCustomersForStaff(db: Db, user: User): Promise<Customer[]> {
  if (!canViewAll(user)) throw new HttpError(403, 'Staff only');
  const rows = await db.query('SELECT id, name, email, phone FROM customers ORDER BY name');
  return rows.map((r) => ({ id: String(r['id']), name: String(r['name']), email: String(r['email']), phone: String(r['phone'] ?? '') }));
}
