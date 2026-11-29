import { test, expect } from '@playwright/test';

// Session 2 homework — broken suite. Read homework/session-2/README.md first.
// Change test.describe.fixme to test.describe, then make every test pass reliably.
// A test can have MORE THAN ONE problem. Fix them all, with one CAUSE comment per problem.

test.describe('homework · account', () => {
  //   test('a logged-in customer can open their favourites from the account menu OLD', async ({ page }) => {
  //   await page.goto('/auth/login');
  //   await page.getByLabel('Email address').fill('customer2@practicesoftwaretesting.com');
  //   await page.getByLabel('Password').fill(process.env.CUSTOMER_PASSWORD as string);
  //   await page.getByRole('button', { name: 'Login' }).click();

  //   expect(page.url()).toContain('/account');
  //   await expect(page.getByTestId('nav-menu')).toHaveText('Jack Howe');

  //   await page.getByTestId('nav-menu').click();
  //   await page.getByTestId('nav-my-favorites').click();
  //   await expect(page.getByRole('heading', { name: 'Favorites' })).toBeVisible();
  // });
  // CAUSE: test data — CUSTOMER_PASSWORD is not defined in .env/.env.example, so fill() got undefined; customer2's password is welcome01 (README)
  // CAUSE: locator — getByLabel('Password') also matched the "Forgot your Password?" link (aria-label), a strict mode violation
  // CAUSE: timing — page.url() was read once, right after clicking Login, before the redirect to /account; toHaveURL retries
  test('a logged-in customer can open their favourites from the account menu', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('customer2@practicesoftwaretesting.com');
    await page.getByLabel('Password *').fill('welcome01');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByTestId('nav-menu')).toHaveText('Jack Howe');

    await page.getByRole('button', { name: 'Jack Howe' }).click();
    await page.getByRole('link', { name: 'My favorites' }).click();
    await expect(page.getByRole('heading', { name: 'Favorites' })).toBeVisible();
  });
});
