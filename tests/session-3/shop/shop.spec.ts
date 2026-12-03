import { test, expect } from '@playwright/test';

// Session 3 · Exercise 1 — find the order dependency.
//
// This suite only passes on one worker, with the tests in the "right" order. Anywhere else it fails.
//   1. Change test.describe.fixme to test.describe below.
//   2. Run it with one worker, then the default, then in random order:
//        npx playwright test session-3/shop --project=chromium --workers=1
//        npx playwright test session-3/shop --project=chromium
//        npx playwright test session-3/shop --project=chromium --workers=1 --shuffle
//   3. Find the dependency. Above the test that depends on another one, write:
//        // CAUSE: order — <one line: what it depends on and why that breaks>
//   4. Fix it: every test sets up what it needs itself (a beforeEach is fine). Delete shop-state.ts.
//   5. Prove it: the suite passes 5 times in a row with --shuffle --repeat-each=5.

const PRODUCT = 'Thor Hammer';

test.describe('shop', () => {
  // every test opens the product itself, so no test needs another one to have run first
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // with many workers the shared course server can take more than 5 s to send the product, so wait for it
    const productLoaded = page.waitForResponse(
      (res) => res.request().method() === 'GET' && /\/api\/products\/[^/?]+$/.test(res.url()),
    );
    await page.getByTestId('product-name').filter({ hasText: PRODUCT }).click();
    await productLoaded;
    await expect(page.getByTestId('product-name')).toHaveText(PRODUCT);
  });

  test('product page shows the name of the product you opened', async ({ page }) => {
    await expect(page.getByTestId('product-name')).toHaveText(PRODUCT);
    await expect(page.getByTestId('add-to-cart')).toBeEnabled();
  });

  // OLD:
  // test('adding the product to the cart shows a confirmation', async ({ page }) => {
  //   await page.goto('/');
  //   await page.getByTestId('product-name').filter({ hasText: shopState.productName }).click();
  //   await page.getByTestId('add-to-cart').click();
  //
  //   await expect(page.getByRole('alert')).toContainText('Product added to shopping cart.');
  // });

  // CAUSE: order — it read shopState.productName, which only the product-page test sets; in another worker or run first it is '' (filter matches every product → strict mode violation), so it only passed after that test in the same worker
  test('adding the product to the cart shows a confirmation', async ({ page }) => {
    await page.getByTestId('add-to-cart').click();

    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart.');
  });
});
