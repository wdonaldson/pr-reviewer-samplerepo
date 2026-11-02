import { HttpError, assertOwner } from './auth.js';
import type { Db } from './db.js';
import { logger, maskEmail } from './logger.js';
import type { Customer, User } from './types.js';

export async function getCustomer(db: Db, user: User, id: string): Promise<Customer> {
  assertOwner(user, { customerId: id });
  const rows = await db.query('SELECT id, name, email, phone FROM customers WHERE id = ?', [id]);
  const row = rows[0];
  if (row === undefined) throw new HttpError(404, 'No such customer');
  logger.info('customer.read', { customerId: id, email: maskEmail(String(row['email'])) });
  return { id: String(row['id']), name: String(row['name']), email: String(row['email']), phone: String(row['phone'] ?? '') };
}
