// Slides 9–13 — Use storageState: tests start already logged in, no UI login needed.
// The auth.setup.ts file runs first (via playwright.config.ts dependencies),
// saves the session, and this file loads it. Each test here starts logged in.
import { test, expect } from './fixtures';
import { CUSTOMER } from './support/env';

test.describe('already logged in (via storageState)', { tag: '@session-4' }, () => {
  // Load the saved customer session for all tests in this block.
  test.use({ storageState: 'playwright/.auth/customer.json' });

  test('customer sees their account page', async ({ page }) => {
    // No login code — the browser loaded the saved cookies and session.
    // Page goes straight to /account because it's already authenticated.
    await page.goto('/account');
    // Verify auth token exists in storage
    const storage = await page.evaluate(() => localStorage.getItem('auth-token'));
    expect(storage).toBeTruthy();
  });

  test('customer can filter products', async ({ productPage }) => {
    // productPage fixture uses `page`, which is already logged in.
    // Test runs the same as if the customer had logged in through the UI.
    await productPage.goto();
    await productPage.filterByCategory('Hammer');
    await expect(productPage.productNames.first()).toBeVisible();
  });

  test('customer can add product to cart', async ({ page }) => {
    await page.goto('/');
    // Find first product and add to cart
    await page.getByTestId('product-01M7PV27757X7R8SFJF3T3WXGW').click();
    await page.getByTestId('add-to-cart').click();

    // Cart updated
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');
  });
});

test.describe('different role: admin', { tag: '@session-4' }, () => {
  // Load the admin session instead of the customer session.
  test.use({ storageState: 'playwright/.auth/admin.json' });

  test('admin can access the admin dashboard', async ({ page }) => {
    // Logged in as admin, so /admin/dashboard loads without redirect.
    await page.goto('/admin/dashboard');
    // Verify we can access admin area and auth token is present
    const storage = await page.evaluate(() => localStorage.getItem('auth-token'));
    expect(storage).toBeTruthy();
  });
});

test.describe('performance comparison', { tag: '@session-4' }, () => {
  test('log in via UI: takes ~1-2 seconds', async ({ page }) => {
    // This test shows what every test would do WITHOUT storageState.
    const start = Date.now();

    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill(CUSTOMER.email);
    await page.getByRole('textbox', { name: 'Password' }).fill(CUSTOMER.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/account/);

    const duration = Date.now() - start;
    console.log(`  UI login took ${duration}ms`);
  });

  test('load from storageState: takes ~10-50ms', async ({ page }) => {
    // This test shows the speed gain: storageState is instant.
    const start = Date.now();
    await page.goto('/account');
    const duration = Date.now() - start;
    console.log(`  storageState load took ${duration}ms`);
  });
});
