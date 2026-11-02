export interface OrderView {
  id: string;
  status: 'open' | 'paid' | 'shipped' | 'cancelled';
  note: string;
  createdAt: string;
  lines: { sku: string; quantity: number; unitPriceCents: number }[];
}

let token = '';

export function setToken(value: string): void {
  token = value;
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!res.ok) throw new Error(((await res.json()) as { error: string }).error);
  return (await res.json()) as T;
}

export const api = {
  orders: () => call<OrderView[]>('GET', '/api/orders'),
  cancel: (id: string) => call<unknown>('POST', `/api/orders/${encodeURIComponent(id)}/cancel`),
  create: (lines: { sku: string; quantity: number }[], note: string) => call<{ id: string }>('POST', '/api/orders', { lines, note }),
};
