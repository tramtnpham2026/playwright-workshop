import { test, expect } from '@playwright/test';

// Session 3 · Exercise 2 — create page objects.
//
// These three tests PASS today, but the login steps and the product steps are copy-pasted.
// If the Login button's label changes, you'd fix it in three places.
//
// Your job:
//   1. Run the tests and keep them passing the whole time:
//        npx playwright test session-3/ex2 --project=chromium
//   2. Fill in pages/login-page.ts and pages/product-page.ts (TODOs in each file).
//   3. Rewrite the tests below to use LoginPage and ProductPage. No page.getBy… calls should be
//      left in this file except in assertions that belong to no page object.
//   4. Keep every assertion. Assertions stay in the test, not in the page object.

test.describe('page objects', () => {
  test('customer can log in and sees their account page', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('customer@practicesoftwaretesting.com');
    await page.getByPlaceholder('Your password').fill('welcome01');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  });

  // Uses an email that doesn't exist on purpose: Toolshop locks a real account after
  // too many failed logins, and the whole cohort shares these accounts.
  test('unknown account shows an error and stays on the login page', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('nobody@example.com');
    await page.getByPlaceholder('Your password').fill('not-the-password');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByTestId('login-error')).toContainText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('logged-in customer can add a product to the cart', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('customer2@practicesoftwaretesting.com');
    await page.getByPlaceholder('Your password').fill('welcome01');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();

    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: 'Thor Hammer' }).click();
    await expect(page.getByTestId('product-name')).toHaveText('Thor Hammer');
    await page.getByTestId('add-to-cart').click();

    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart.');
  });
});
