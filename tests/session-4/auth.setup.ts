// Slide 10–11 — Log in once and save the session for all tests.
// This file is a "setup" project: it runs BEFORE all other tests, once per browser.
// Tests load the saved storageState (cookies + local storage) and start already logged in.
import { test as setup, expect } from '@playwright/test';
import { ADMIN, CUSTOMER } from './support/env';

const authFile = 'playwright/.auth/customer.json';

setup('log in as customer', async ({ page }) => {
  // Visit the login page
  await page.goto('/auth/login');

  // Fill in credentials
  await page.getByLabel('Email address').fill(CUSTOMER.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(CUSTOMER.password);
  await page.getByRole('button', { name: 'Login' }).click();

  // Wait until really logged in — this is CRITICAL.
  // Without it, you might save the state before the login cookie exists.
  await expect(page).toHaveURL(/account/);

  // Save the browser's cookies and local storage to a file.
  // Later, tests will load this file and start already logged in.
  await page.context().storageState({ path: authFile });
});

// (Optional) Admin login for tests that need admin role
setup.describe('admin', () => {
  setup('log in as admin', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill(ADMIN.email);
    await page.getByRole('textbox', { name: 'Password' }).fill(ADMIN.password);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/admin\/dashboard/);

    // Save to a separate file: one state per role.
    await page.context().storageState({ path: 'playwright/.auth/admin.json' });
  });
});
