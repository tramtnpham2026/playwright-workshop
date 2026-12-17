// Slide 9 — one fixture idea, two kinds of test.
//   UI test  → built-in `page`    (a browser tab)
//   API test → built-in `request` (HTTP calls, no browser)
import { test, expect } from '@playwright/test';
import { API_URL } from './support/env';

test('UI: the Hammer category lists only hammers', { tag: '@session-4' }, async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Hammer', { exact: true }).check();

  const names = page.getByTestId('product-name');
  await expect(names.first()).toBeVisible();
  // Retries until the filtered list has replaced the full one.
  await expect(names.filter({ hasNotText: /hammer/i })).toHaveCount(0);
});

test('API: /products?by_category returns only hammers', { tag: '@session-4' }, async ({ request }) => {
  // The config's baseURL is the web app, so the API is called by its full URL.
  // Category ids change when the data is reset, so look the id up by name first.
  const tree = await request.get(`${API_URL}/categories/tree`);
  await expect(tree).toBeOK();
  type Category = { id: string; name: string; sub_categories: Category[] };
  const categories: Category[] = await tree.json();
  const hammer = categories.flatMap((c) => c.sub_categories).find((c) => c.name === 'Hammer');
  expect(hammer, 'Hammer category').toBeDefined();

  const res = await request.get(`${API_URL}/products`, { params: { by_category: hammer!.id } });
  await expect(res).toBeOK();

  const body = await res.json();
  const names: string[] = body.data.map((p: { name: string }) => p.name);
  expect(names.length).toBeGreaterThan(0);
  expect(names.filter((n) => !/hammer/i.test(n))).toEqual([]);
});

test('API: a protected endpoint needs a token', { tag: '@session-4' }, async ({ request }) => {
  // Without logging in, /users/me is refused — that is what adminApi (slide 10) solves.
  const res = await request.get(`${API_URL}/users/me`);
  expect(res.status()).toBe(401);
});
