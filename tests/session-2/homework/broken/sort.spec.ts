import { test, expect } from '@playwright/test';
import { HomePage } from '../../../../pages/home-page';

// Session 2 homework — broken suite. Read homework/session-2/README.md first.
// Change test.describe.fixme to test.describe, then make every test pass reliably.
// A test can have MORE THAN ONE problem. Fix them all, with one CAUSE comment per problem.
// Session 3 Part A: the locators now live in pages/home-page.ts.

test.describe('homework · sort', () => {
  // test('filtering by Wrench and sorting Z to A lists the spanners first', async ({ page }) => {
  //   await page.goto('/');
  //   await page.getByRole('checkbox', { name: 'Wrench', exact: true }).check();

  //   const count = await page.getByTestId('product-name').count();
  //   expect(count).toBe(3);

  //   await page.getByTestId('sort').selectOption('Name (Z - A)');

  //   const firstName = await page.getByTestId('product-name').first().textContent();
  //   expect(firstName?.trim()).toBe('Open-end Spanners (Set)');
  // });

  // CAUSE: timing — count() counted the products once, right after ticking Wrench, before the filter had been applied (got 9, not 3); toHaveCount() waits for the filtered list
  // CAUSE: timing — textContent() read the first name once, right after choosing the sort, before the list was re-sorted; toHaveText() retries until the new order is shown
  // CAUSE: weak assertion — checking only the first product cannot prove the list is sorted Z to A; assert the names of all three Wrench products in order
  test('filtering by Wrench and sorting Z to A lists the spanners first', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.goto();
    await homePage.filterByCategory('Wrench');

    await expect(homePage.productNames).toHaveCount(3);

    await homePage.sortBy('Name (Z - A)');

    await expect(homePage.productNames).toHaveText([
      'Open-end Spanners (Set)',
      'Angled Spanner',
      'Adjustable Wrench',
    ]);
  });
});
