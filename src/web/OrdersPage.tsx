import { useEffect, useState } from 'react';
import { api, type OrderView } from './api.js';
import { OrderFilters, type StatusFilter } from './OrderFilters.js';

function total(order: OrderView): string {
  const cents = order.lines.reduce((sum, l) => sum + l.quantity * l.unitPriceCents, 0);
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [message, setMessage] = useState('');
  const [text, setText] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    void api.orders().then(setOrders, (e: Error) => setMessage(e.message));
  }, []);

  const shown = orders.filter((o) => (status === 'all' || o.status === status) && o.note.toLowerCase().includes(text.toLowerCase()));
  const open = orders.find((o) => o.id === selected);

  const cancel = async (id: string): Promise<void> => {
    try {
      await api.cancel(id);
      setOrders(await api.orders());
      setMessage('The order was cancelled.');
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <main>
      <h1>Your orders</h1>
      <OrderFilters onChange={(t, s) => { setText(t); setStatus(s); }} />
      <p role="status">{message}</p>
      <table>
        <caption>Orders, newest first</caption>
        <thead>
          <tr>
            <th scope="col">Order</th>
            <th scope="col">Status</th>
            <th scope="col">Total</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((o) => (
            <tr key={o.id}>
              <th scope="row">
                <span className="order-link" onClick={() => setSelected(o.id)}>
                  {o.id}
                </span>
              </th>
              <td>{o.status}</td>
              <td>{total(o)}</td>
              <td>
                {o.status === 'open' ? (
                  <button type="button" onClick={() => void cancel(o.id)}>
                    Cancel order {o.id}
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {open === undefined ? null : (
        <aside aria-label={`Order ${open.id}`} className="panel">
          <img src="/assets/truck.svg" alt="" />
          <p>{open.note === '' ? 'No note on this order.' : open.note}</p>
          <button type="button" aria-label="Close the order panel" onClick={() => setSelected(null)}>
            ×
          </button>
        </aside>
      )}
    </main>
  );
}
