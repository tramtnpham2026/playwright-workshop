import { test, expect } from '@playwright/test';

// Session 2 homework — broken suite. Read homework/session-2/README.md first.
// Change test.describe.fixme to test.describe, then make every test pass reliably.
// A test can have MORE THAN ONE problem. Fix them all, with one CAUSE comment per problem.

// let page: Page;

// test.describe.fixme('homework · product', () => {
//   test.beforeAll(async ({ browser }, testInfo) => {
//     page = await browser.newPage({ baseURL: testInfo.project.use.baseURL });
//   });

//   test.afterAll(async () => {
//     await page.close();
//   });

//   test('Thor Hammer can be added to the cart from its product page', async ({ page }) => {
//     // URL copied from the address bar while writing this test
//     await page.goto('/product/01HXA3R7Q2M8VZK4T6N9B1C5DE');
//     await expect(page.getByTestId('product-name')).toHaveText('Thor Hammer');
//     await expect(page.getByTestId('unit-price')).toHaveText('11.14');

//     await page.getByTestId('add-to-cart').click();

//     const confirmations = await page.getByRole('alert').filter({ hasText: 'Product added to shopping cart.' }).count();
//     expect(confirmations).toBe(1);
//     await expect(page.getByTestId('cart-quantity')).toHaveText('1');
//   });

//   test('opening Claw Hammer shows its product page', async () => {
//     await page.goto('/');
//     await page.getByTestId('product-name').filter({ hasText: /^\s*Claw Hammer\s*$/ }).click();

//     await expect(page.getByTestId('product-name')).toHaveText('Claw Hammer');
//   });

//   test('the open product can be added to the cart', async () => {
//     await page.getByTestId('add-to-cart').click();

//     await expect(page.getByTestId('cart-quantity')).toHaveText('1');
//   });
// });

// CAUSE: test data — the product URL was copied from the address bar, but product ids change whenever the data is reset, so the page shows no product; open Thor Hammer by clicking it on the home page like a user
// CAUSE: timing — count() counted the confirmation alerts once, right after the click, and toBe(1) never retried; use expect(locator).toHaveCount(1), which waits for the alert
// CAUSE: shared state — a page created in beforeAll was shared between tests, so "the open product can be added" only worked if "opening Claw Hammer" ran just before it in the same worker (fails with --shuffle, after a retry or a failure); each test now uses its own page fixture and opens the product itself
test.describe('homework · product', () => {
  test('Thor Hammer can be added to the cart from its product page', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: /^\s*Thor Hammer\s*$/ }).click();
    await expect(page.getByTestId('product-name')).toHaveText('Thor Hammer');
    await expect(page.getByTestId('unit-price')).toHaveText('11.14');

    await page.getByTestId('add-to-cart').click();

    await expect(page.getByRole('alert').filter({ hasText: 'Product added to shopping cart.' })).toHaveCount(1);
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');
  });

  test('opening Claw Hammer shows its product page', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: /^\s*Claw Hammer\s*$/ }).click();

    await expect(page.getByTestId('product-name')).toHaveText('Claw Hammer');
  });

  test('the open product can be added to the cart', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: /^\s*Claw Hammer\s*$/ }).click();
    await expect(page.getByTestId('product-name')).toHaveText('Claw Hammer');

    await page.getByTestId('add-to-cart').click();

    await expect(page.getByRole('alert').filter({ hasText: 'Product added to shopping cart.' })).toHaveCount(1);
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');
  });
});
