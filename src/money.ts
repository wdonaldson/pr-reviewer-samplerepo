/** Money is a whole number of cents everywhere: the payments service rejects anything else. */
export type Cents = number;

/** `pct` percent of an amount, rounded to a whole cent. */
export const percentOf = (amount: Cents, pct: number): Cents => Math.round((amount * pct) / 100);

export const formatCents = (amount: Cents): string => `$${(amount / 100).toFixed(2)}`;
