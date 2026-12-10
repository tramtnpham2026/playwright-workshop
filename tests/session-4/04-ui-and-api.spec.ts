// Slide 9 — one fixture idea, two kinds of test.
//   UI test  → built-in `page`    (a browser tab)
//   API test → built-in `request` (HTTP calls, no browser)
import { test, expect } from '@playwright/test';
import { API_URL } from './support/env';

test('UI: searching for "hammer" lists hammers', { tag: '@session-4' }, async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('search-query').fill('hammer');
  await page.getByTestId('search-submit').click();

  const names = page.getByTestId('product-name');
  await expect(page.getByText('Searched for: hammer')).toBeVisible();
  await expect(names.first()).toBeVisible();
  await expect(names.filter({ hasNotText: /hammer/i })).toHaveCount(0);
});

test('API: /products/search returns hammers', { tag: '@session-4' }, async ({ request }) => {
  // The config's baseURL is the web app, so the API is called by its full URL.
  const res = await request.get(`${API_URL}/products/search`, { params: { q: 'hammer' } });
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
