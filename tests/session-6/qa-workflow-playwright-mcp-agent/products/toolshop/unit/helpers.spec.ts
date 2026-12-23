// Unit tests of Toolshop's pure helpers and templates (no browser, no app). Project: unit.
import { test, expect } from '@playwright/test';
import { pickSlice, usableProducts } from '../helpers/catalogue.helper';
import { lineTotal, money } from '../helpers/price.helper';
import { createGuest, createUnknownEmail } from '../models/guest.template';
import type { Product } from '../models/product.model';
import { createGiftCard } from '../models/payment.template';
import { ToolshopUrls } from '../models/toolshop-urls.const';

const product = (name: string, extra: Partial<Product> = {}): Product => ({
  id: name,
  name,
  price: 1,
  description: '',
  inStock: true,
  ecoFriendly: false,
  ...extra,
});

test('money formats with two decimals', () => {
  expect(money(14.15)).toBe('$14.15');
  expect(money(3)).toBe('$3.00');
});

test('lineTotal rounds to two decimals (BR4)', () => {
  expect(lineTotal(9.17, 3)).toBe(27.51);
  expect(lineTotal(0.1, 3)).toBe(0.3);
});

test('pickSlice is stable for a key, wraps around and refuses too few items', () => {
  const list = ['a', 'b', 'c'];
  expect(pickSlice(list, 'x', 2)).toEqual(pickSlice(list, 'x', 2));
  expect(new Set(pickSlice(list, 'x', 3)).size).toBe(3);
  expect(() => pickSlice(list, 'x', 4)).toThrow('need 4 items');
});

test('usableProducts drops out-of-stock, eco-friendly and contained names', () => {
  const all = [product('Hammer'), product('Claw Hammer'), product('Pliers', { inStock: false }), product('Bamboo Saw', { ecoFriendly: true }), product('Wrench')];
  expect(usableProducts(all).map((p) => p.name)).toEqual(['Claw Hammer', 'Wrench']);
});

test('templates give valid, unique data and accept overrides', () => {
  expect(createGuest('1').email).not.toBe(createGuest('2').email);
  expect(createGuest('1', { firstName: 'Ann' }).firstName).toBe('Ann');
  expect(createUnknownEmail('9')).toMatch(/@example\.com$/);
  expect(createGiftCard().number).toMatch(/^[A-Za-z0-9]{16}$/);
  expect(createGiftCard().validationCode).toMatch(/^[A-Za-z0-9]{4}$/);
});

test('product URLs are encoded', () => {
  expect(ToolshopUrls.product('01ABC')).toBe('/product/01ABC');
  expect(ToolshopUrls.product('a/b')).toBe('/product/a%2Fb');
});
