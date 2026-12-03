import { test, expect } from '@playwright/test';
import cases from './data/register-errors.json';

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
//
// Fourth row (step 5): typing letters into Phone shows "Only numbers are allowed."
//
// WHAT I SAW while exploring /auth/register: a password of exactly 6 characters ("abcdef") still shows
// "Password must be minimal 6 characters long." — the rule says 6 is enough, so this looks like an off-by-one bug.

test.describe('register form validation', () => {
  for (const c of cases) {
    // field and value make the name unique, even when two rows expect the same message
    test(`register shows "${c.message}" when ${c.field} is "${c.value}"`, async ({ page }) => {
      await page.goto('/auth/register');
      await page.getByTestId(c.field).fill(c.value);
      await page.getByTestId('register-submit').click();

      await expect(page.getByTestId(c.errorTestId)).toContainText(c.message);
    });
  }
});
