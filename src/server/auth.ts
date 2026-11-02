import type { IncomingMessage } from 'node:http';
import type { Order, User } from './types.js';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const sessions = new Map<string, User>();

export function startSession(token: string, user: User): void {
  sessions.set(token, user);
}

export function endSession(token: string): void {
  sessions.delete(token);
}

/** The signed-in user of a request, or a 401. */
export function requireUser(req: IncomingMessage): User {
  const header = req.headers['authorization'] ?? '';
  const user = sessions.get(header.replace(/^Bearer /, ''));
  if (user === undefined) throw new HttpError(401, 'Sign in first');
  return user;
}

export function canViewAll(user: User): boolean {
  return user.role === 'staff';
}

/** A customer sees only their own orders; staff see every order. */
export function assertOwner(user: User, order: Pick<Order, 'customerId'>): void {
  if (canViewAll(user)) return;
  if (order.customerId !== user.id) throw new HttpError(404, 'No such order');
}
