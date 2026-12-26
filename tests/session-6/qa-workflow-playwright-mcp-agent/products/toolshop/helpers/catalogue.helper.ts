import type { Product } from '../models/product.model';

export function stableHash(text: string): number {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** `count` consecutive items of `list` from a position derived from `key` (wraps around). */
export function pickSlice<T>(list: readonly T[], key: string, count: number): T[] {
  if (list.length < count) throw new Error(`need ${count} items, only ${list.length} available`);
  const start = stableHash(key) % list.length;
  return Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
}

/**
 * Products a test may buy: in stock; not eco-friendly (they get an "Eco-Friendly Discount (5%)"
 * SCRUM-102 does not describe, OBS-3); and with a name not contained in another product's name,
 * so name-based locators stay unambiguous.
 */
export function usableProducts(all: readonly Product[]): Product[] {
  const candidates = all.filter((p) => p.inStock && !p.ecoFriendly);
  return candidates.filter((p) => !candidates.some((o) => o !== p && o.name.includes(p.name)));
}
