// Slide 5 — you already use fixtures: `page` is one.
// Refactored to import `test` from fixtures.ts: the built-in fixtures (page, context…) are still
// there, and the custom productPage fixture is added on top of them.
import { test, expect } from './fixtures';

test('filter by category', { tag: '@session-4' }, async ({ productPage }) => {
  //                    ^^^^^^^^^^^
  // You ask for 'productPage' by name. Playwright builds it from the 'page' fixture
  // before the test and cleans both up after.
  await productPage.goto();
  await productPage.filterByCategory('Hammer');

  await expect(productPage.page.getByLabel('Hammer', { exact: true })).toBeChecked();
  await expect(productPage.productNames.first()).toBeVisible();
});

test('each test gets its own page', { tag: '@session-4' }, async ({ productPage, context }) => {
  // A fresh context per test: nothing from the previous test (cookies, storage) leaks in.
  await productPage.goto();
  expect(await context.cookies()).toEqual([]);
  expect(context.pages()).toHaveLength(1);
});
