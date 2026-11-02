/** Money is whole cents, always an integer. */
export function addCents(...amounts: number[]): number {
  return amounts.reduce((sum, n) => sum + n, 0);
}

export function lineTotalCents(quantity: number, unitPriceCents: number): number {
  return quantity * unitPriceCents;
}

export function formatMoney(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}
