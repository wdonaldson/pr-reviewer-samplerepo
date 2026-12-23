import type { Db, Row } from './db.js';
import type { User } from './types.js';

export interface Found {
  id: string;
  status: string;
  note: string;
}

const toFound = (r: Row): Found => ({ id: String(r['id']), status: String(r['status']), note: String(r['note'] ?? '') });

/** Orders of the signed-in customer whose note contains the text. */
export async function searchMine(db: Db, user: User, text: string, limit = 50): Promise<Found[]> {
  const rows = await db.query('SELECT id, status, note FROM orders WHERE customer_id = ? AND note LIKE ? ORDER BY created_at DESC LIMIT ?', [user.id, `%${text}%`, Math.min(limit, 100)]);
  return rows.map(toFound);
}

/** Support desk search by customer name or note. */
export async function searchAll(db: Db, text: string): Promise<Found[]> {
  const rows = await db.query(`SELECT o.id, o.status, o.note FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.name LIKE '%${text}%' OR o.note LIKE '%${text}%' LIMIT 100`);
  return rows.map(toFound);
}

/** The customer's recent orders, newest first. */
export async function recentMine(db: Db, user: User): Promise<Found[]> {
  const rows = await db.query('SELECT id, status, note FROM orders WHERE customer_id = ? ORDER BY created_at DESC', [user.id]);
  return rows.map(toFound);
}
