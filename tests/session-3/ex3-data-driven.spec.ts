import { test, expect } from '@playwright/test';

// Session 3 · Exercise 3 — make it data-driven.
//
// Three tests, the same steps, only the data changes: which field, what you type, which error appears.
//
// Your job:
//   1. Run the tests and keep them passing:
//        npx playwright test session-3/ex3 --project=chromium
//   2. Fill in tests/session-3/data/register-errors.json: one row per test below
//      (the first row is done for you as an example).
//   3. Replace the three tests with ONE loop over the JSON file:
//        import cases from './data/register-errors.json';
//        for (const c of cases) { test(`register shows "${c.message}"`, async ({ page }) => { … }); }
//   4. Every generated test needs a unique name: put the data in it.
//   5. Add a fourth row of your own (explore /auth/register first) without touching the test code.

test.describe('register form validation', () => {
  test('empty email shows "Email is required"', async ({ page }) => {
    await page.goto('/auth/register');
    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('email-error')).toContainText('Email is required');
  });

  test('badly formatted email shows "Email format is invalid"', async ({ page }) => {
    await page.goto('/auth/register');
    await page.getByTestId('email').fill('not-an-email');
    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('email-error')).toContainText('Email format is invalid');
  });

  test('short password shows the minimum length rule', async ({ page }) => {
    await page.goto('/auth/register');
    await page.getByTestId('password').fill('abc');
    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('password-error')).toContainText('Password must be minimal 6 characters long');
  });
});
