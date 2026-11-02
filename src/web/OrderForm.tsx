import { useState, type FormEvent } from 'react';
import { api } from './api.js';

export function OrderForm({ onCreated }: { onCreated: () => void }) {
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    try {
      await api.create([{ sku, quantity: Number(quantity) }], note);
      setError('');
      onCreated();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)}>
      <h2>New order</h2>
      <label htmlFor="sku">Product code</label>
      <input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} required />
      <label htmlFor="qty">Quantity</label>
      <input id="qty" type="number" min={1} max={999} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
      <label htmlFor="note">Note for the packer</label>
      <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} />
      {error === '' ? null : <p role="alert">{error}</p>}
      <button type="submit">Place order</button>
    </form>
  );
}
