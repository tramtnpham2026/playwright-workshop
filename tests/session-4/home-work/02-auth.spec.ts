// Assignment 2 — Authentication with storageState.
// Prerequisite: `auth.setup.ts` (the "setup" project) has produced
//   playwright/.auth/customer.json and playwright/.auth/admin.json
// Running with --project=chromium runs the setup project first.
import { test, expect } from '../fixtures';
import { test as apiTest } from '../api-fixtures';
import { savedState } from './auth-state';

// The saved sessions from auth.setup.ts (playwright/.auth/*.json). savedState() hands over the saved file and
// only logs in again if it is older than 4 minutes: the token expires after 5 (see Q3 and auth-state.ts).
const CUSTOMER_STATE = { storageState: async ({}, use: (file: string) => Promise<void>) => use(await savedState('customer')) };
const ADMIN_STATE = { storageState: async ({}, use: (file: string) => Promise<void>) => use(await savedState('admin')) };
// Names of the public demo accounts, as shown in the account menu.
const CUSTOMER_NAME = 'Jane Doe';
const ADMIN_NAME = 'John Doe';

// ---------------------------------------------------------------------------
// Task 1 — Prove the session is really loaded.
// Open /account as the customer using the saved state and assert something that
// shows the CUSTOMER is logged in (e.g. their name in the nav menu, the page title).
// Then write one comment: why is `toHaveURL(/account/)` alone a weak check?
// ---------------------------------------------------------------------------
test.describe('Task 1: customer session', () => {
  test.use(CUSTOMER_STATE);

  test('customer is logged in on /account', async ({ page }) => {
    await page.goto('/account');

    // toHaveURL(/account/) alone is weak: the URL is set the moment we call goto(), before the app has
    // checked the token, and it says nothing about WHO is logged in (an admin state would pass too).
    // The account page and the customer's own name in the menu prove the saved session was loaded.
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByTestId('page-title')).toHaveText('My account');
    await expect(page.getByTestId('nav-menu')).toHaveText(CUSTOMER_NAME);
    await expect(page.getByTestId('nav-sign-in')).toBeHidden();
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
  test.use(CUSTOMER_STATE);

  test('the rest of the block is logged in', async ({ page }) => {
    await page.goto('/account');

    await expect(page.getByTestId('nav-menu')).toHaveText(CUSTOMER_NAME);
  });

  test.describe('logged out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('anonymous visitor is sent to the login page', async ({ page }) => {
      await page.goto('/account');

      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
      await expect(page.getByTestId('nav-sign-in')).toBeVisible();
      await expect(page.getByTestId('nav-menu')).toBeHidden();
    });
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
  test.use(CUSTOMER_STATE);

  test('customer is kept out of /admin/dashboard', async ({ page }) => {
    await page.goto('/admin/dashboard');

    // WHAT I SAW: the customer is redirected to the login page, but stays logged in
    // (the menu still shows their name). No error message is shown.
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByTestId('nav-menu')).toHaveText(CUSTOMER_NAME);
    await expect(page.getByRole('heading', { name: 'Sales over the years' })).toBeHidden();
  });
});

test.describe('Task 3: admin can see admin', () => {
  test.use(ADMIN_STATE);

  test('admin sees the dashboard', async ({ page }) => {
    await page.goto('/admin/dashboard');

    await expect(page).toHaveURL(/\/admin\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Sales over the years' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Latest orders' })).toBeVisible();
    await expect(page.getByTestId('nav-menu')).toHaveText(ADMIN_NAME);
  });
});

// ---------------------------------------------------------------------------
// Task 4 — Two roles in ONE test.
// Create two browser contexts (browser.newContext({ storageState })): one admin, one customer.
// Admin creates a brand through the UI or API (use ../api-fixtures `newBrand` if you like);
// the customer context must not be able to open /admin/brands.
// Close both contexts at the end (or use a try/finally).
// ---------------------------------------------------------------------------
// newBrand (from ../api-fixtures) creates the brand through the admin API before the test and deletes it after.
apiTest('admin and customer in the same test', async ({ browser, newBrand }) => {
  const adminContext = await browser.newContext({ storageState: await savedState('admin') });
  const customerContext = await browser.newContext({ storageState: await savedState('customer') });

  try {
    // Admin: the new brand is listed in the admin area.
    const adminPage = await adminContext.newPage();
    await adminPage.goto('/admin/brands');
    await expect(adminPage.getByTestId('page-title')).toHaveText('Brands');
    await adminPage.getByTestId('brand-search-query').fill(newBrand.name);
    await adminPage.getByTestId('brand-search-submit').click();
    await expect(adminPage.getByRole('row').filter({ hasText: newBrand.name })).toContainText(newBrand.slug);

    // Customer: the same page is not available, they are sent to the login page.
    const customerPage = await customerContext.newPage();
    await customerPage.goto('/admin/brands');
    await expect(customerPage).toHaveURL(/\/auth\/login$/);
    await expect(customerPage.getByTestId('nav-menu')).toHaveText(CUSTOMER_NAME);
    await expect(customerPage.getByRole('cell', { name: newBrand.name })).toBeHidden();
  } finally {
    await adminContext.close();
    await customerContext.close();
  }
});

// ---------------------------------------------------------------------------
// Task 5 — Questions (answer in comments, 1–3 lines each)
//
// Q1. What exactly does storageState contain, and what does it NOT contain
//     (think: sessionStorage)?
// A1: Cookies and the localStorage of each origin (and IndexedDB if you ask for it). It does NOT contain
//     sessionStorage, in-memory app state or HTTP auth headers. An app that keeps its token in sessionStorage
//     starts logged out even with a saved state.
//
// Q2. Why must the setup test wait for `toHaveURL(...)` BEFORE calling storageState()?
// A2: Clicking Login only sends the request. The token is written to storage when the response comes back and
//     the app redirects. Saving earlier writes a file without the token, and every test then starts logged out.
//
// Q3. The Toolshop token expires after 5 minutes. What happens to a 20-minute suite that
//     loads storageState once? Name one way to handle it.
// A3: Tests that run after the first 5 minutes get 401 and end up logged out, so they fail for no visible reason.
//     Fix: log in again when the state is older than the token lifetime (or once per worker / per file),
//     or refresh the token through the API before it expires. I hit this in CI (the suite takes ~6 min, Task 4
//     ran after 5 min and was logged out), so auth-state.ts now re-logs in through the API when the file is > 4 min old.
//
// Q4. Why is `playwright/.auth/` in .gitignore? Check that it really is, in this repo.
// A4: The files hold live session tokens, which are the same as a password while they are valid, and they are
//     regenerated by the setup project on every run. Checked: .gitignore line 6 is `playwright/.auth/`.
// ---------------------------------------------------------------------------
