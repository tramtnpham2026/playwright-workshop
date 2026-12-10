// Assignment 2 — Authentication with storageState.
// Prerequisite: `auth.setup.ts` (the "setup" project) has produced
//   playwright/.auth/customer.json and playwright/.auth/admin.json
// Running with --project=chromium runs the setup project first.
import { test, expect } from '../fixtures';
import { ADMIN, CUSTOMER } from '../support/env';

// ---------------------------------------------------------------------------
// Task 1 — Prove the session is really loaded.
// Open /account as the customer using the saved state and assert something that
// shows the CUSTOMER is logged in (e.g. their name in the nav menu, the page title).
// Then write one comment: why is `toHaveURL(/account/)` alone a weak check?
// ---------------------------------------------------------------------------
test.describe('Task 1: customer session', () => {
  test.use({ storageState: 'playwright/.auth/customer.json' });

  test.fixme('customer is logged in on /account', async ({ page }) => {
    // TODO
  });
});

// ---------------------------------------------------------------------------
// Task 2 — Opt out of a session.
// A logged-in describe block needs ONE test that starts logged OUT.
// Override storageState for that test only, then assert that visiting /account
// redirects to the login page.
// Hint: an empty state is { cookies: [], origins: [] }.
// ---------------------------------------------------------------------------
test.describe('Task 2: logged in by default, logged out on demand', () => {
  test.use({ storageState: 'playwright/.auth/customer.json' });

  test.fixme('anonymous visitor is sent to the login page', async ({ page }) => {
    // TODO: override storageState for this test (test.use inside a nested describe)
  });
});

// ---------------------------------------------------------------------------
// Task 3 — Role-based access.
// With the CUSTOMER state, open /admin/dashboard and assert the customer
// does NOT get the admin area. Then do the same with the ADMIN state and
// assert the dashboard is shown.
// Observe first what the app does for a customer (redirect? error?) and
// assert exactly that, not just "something is not visible".
// ---------------------------------------------------------------------------
test.describe('Task 3: customer cannot see admin', () => {
  test.use({ storageState: 'playwright/.auth/customer.json' });

  test.fixme('customer is kept out of /admin/dashboard', async ({ page }) => {
    // TODO
  });
});

test.describe('Task 3: admin can see admin', () => {
  test.use({ storageState: 'playwright/.auth/admin.json' });

  test.fixme('admin sees the dashboard', async ({ page }) => {
    // TODO
  });
});

// ---------------------------------------------------------------------------
// Task 4 — Two roles in ONE test.
// Create two browser contexts (browser.newContext({ storageState })): one admin, one customer.
// Admin creates a brand through the UI or API (use ../api-fixtures `newBrand` if you like);
// the customer context must not be able to open /admin/brands.
// Close both contexts at the end (or use a try/finally).
// ---------------------------------------------------------------------------
test.fixme('admin and customer in the same test', async ({ browser }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 5 — Questions (answer in comments, 1–3 lines each)
//
// Q1. What exactly does storageState contain, and what does it NOT contain
//     (think: sessionStorage)?
// A1:
//
// Q2. Why must the setup test wait for `toHaveURL(...)` BEFORE calling storageState()?
// A2:
//
// Q3. The Toolshop token expires after 5 minutes. What happens to a 20-minute suite that
//     loads storageState once? Name one way to handle it.
// A3:
//
// Q4. Why is `playwright/.auth/` in .gitignore? Check that it really is, in this repo.
// A4:
// ---------------------------------------------------------------------------
void ADMIN;
void CUSTOMER;
void expect;
