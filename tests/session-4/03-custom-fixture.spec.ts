// Slides 7–8 — using the custom page-object fixtures from fixtures.ts.
// Common mistake: importing `test` from '@playwright/test' here — loginPage would be undefined.
import { test, expect } from './fixtures';
import { CUSTOMER } from './support/env';

test('customer can log in', { tag: '@session-4' }, async ({ loginPage, page }) => {
  await loginPage.goto();
  await loginPage.login(CUSTOMER.email, CUSTOMER.password);
  await expect(page).toHaveURL(/account/);
});

test('search shows only matching products', { tag: '@session-4' }, async ({ productPage }) => {
  await productPage.goto();
  await productPage.search('hammer');

  await expect(productPage.page.getByText('Searched for: hammer')).toBeVisible();
  await expect(productPage.productNames.first()).toBeVisible();
  await expect(productPage.productNames.filter({ hasNotText: /hammer/i })).toHaveCount(0);
});

test('fixtures share one page', { tag: '@session-4' }, async ({ loginPage, productPage }) => {
  // Both page objects were built on the same `page` fixture — one tab per test.
  expect(loginPage.page).toBe(productPage.page);
});
