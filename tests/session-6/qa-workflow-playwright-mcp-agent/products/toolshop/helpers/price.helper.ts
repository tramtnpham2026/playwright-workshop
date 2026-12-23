/** "$14.15" */
export function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** BR4: unit price × quantity, rounded to 2 decimals. */
export function lineTotal(price: number, quantity: number): number {
  return Math.round(price * quantity * 100) / 100;
}
