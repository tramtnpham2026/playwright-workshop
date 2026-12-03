import { test, expect } from '@playwright/test';
import { shopState } from './shop-state';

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

test.describe.fixme('shop', () => {
  test('product page shows the name of the product you opened', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: 'Thor Hammer' }).click();

    await expect(page.getByTestId('product-name')).toHaveText('Thor Hammer');
    await expect(page.getByTestId('add-to-cart')).toBeEnabled();

    shopState.productName = 'Thor Hammer';
  });

  test('adding the product to the cart shows a confirmation', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: shopState.productName }).click();
    await page.getByTestId('add-to-cart').click();

    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart.');
  });
});
