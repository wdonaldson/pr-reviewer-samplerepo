import { useState } from 'react';

export type StatusFilter = 'all' | 'open' | 'paid' | 'shipped' | 'cancelled';

const STATUSES: StatusFilter[] = ['all', 'open', 'paid', 'shipped', 'cancelled'];

export function OrderFilters({ onChange }: { onChange: (text: string, status: StatusFilter) => void }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const apply = (nextText: string, nextStatus: StatusFilter): void => {
    setText(nextText);
    setStatus(nextStatus);
    console.log('filter changed', nextStatus);
    onChange(nextText, nextStatus);
  };

  return (
    <section aria-label="Filters" className="filters">
      <input type="search" placeholder="Search by note" value={text} onChange={(e) => apply(e.target.value, status)} />
      <label htmlFor="status-filter">Status</label>
      <select id="status-filter" value={status} onChange={(e) => apply(text, e.target.value as StatusFilter)}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <button type="button" className="clear" onClick={() => apply('', 'all')}>
        <svg viewBox="0 0 16 16" width="16" height="16">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" />
        </svg>
      </button>
      <p className="filter-hint">The list changes as you type.</p>
    </section>
  );
}
