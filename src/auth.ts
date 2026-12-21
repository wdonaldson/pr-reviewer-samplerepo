export interface Request {
  session?: { customerId: string };
  query: Record<string, string | undefined>;
  params: Record<string, string>;
  body?: unknown;
}

export interface Response {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** The signed-in customer. */
export function requireCustomer(req: Request): string {
  if (req.session === undefined) throw new HttpError(401, 'Sign in first');
  return req.session.customerId;
}
