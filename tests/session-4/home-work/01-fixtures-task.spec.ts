// Assignment 1, code task — uses the fixture from my-fixtures.ts.
// `test` comes from my-fixtures.ts (which extends ../fixtures), not from '@playwright/test'.
import { test, expect } from './my-fixtures';

test.describe('my own fixture: newCustomer', () => {
  // These tests log in through the UI, so they must not start with the customer state.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('a new customer can log in and sees their own name', async ({ page, loginPage, newCustomer }) => {
    await loginPage.goto();
    await loginPage.login(newCustomer.email, newCustomer.password);

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByTestId('page-title')).toHaveText('My account');
    await expect(page.getByTestId('nav-menu')).toHaveText(`${newCustomer.firstName} ${newCustomer.lastName}`);
  });

  test('each test gets its own customer', async ({ page, loginPage, newCustomer }) => {
    // A brand-new account has no favourites yet: nothing is left over from another test.
    await loginPage.goto();
    await loginPage.login(newCustomer.email, newCustomer.password);
    await expect(page).toHaveURL(/\/account$/);

    await page.goto('/account/favorites');

    await expect(page.getByTestId('page-title')).toHaveText('Favorites');
    await expect(page.getByText('There are no favorites yet.')).toBeVisible();
  });
});
