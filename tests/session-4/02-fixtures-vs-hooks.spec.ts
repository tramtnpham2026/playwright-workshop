// Slide 6 — fixtures vs hooks. The same setup written both ways.
// Run with:  npx playwright test 02-fixtures-vs-hooks --project=chromium --workers=1
// and watch the console: the hook runs for every test, the fixture only when asked for.
import { test as base, expect } from '@playwright/test';
import { ProductPage } from './pages/product-page';

base.describe('with beforeEach / afterEach', { tag: '@session-4' }, () => {
  let productPage: ProductPage;

  base.beforeEach(async ({ page }) => {
    console.log('  beforeEach: setup (runs for EVERY test in this block)');
    productPage = new ProductPage(page);
    await productPage.goto();
  });

  base.afterEach(() => {
    console.log('  afterEach: cleanup (a separate hook to remember)');
  });

  base('filter by pliers', async () => {
    await productPage.filterByCategory('Pliers');
    await expect(productPage.productNames.filter({ hasText: /pliers/i }).first()).toBeVisible();
  });

  base('a test that does not need the product page', async ({ page }) => {
    // beforeEach still ran for this test, even though we don't need productPage.
    // The page is already loaded, so elements from / are visible.
    await expect(page.getByTestId('nav-home')).toBeVisible();
  });
});

// The same setup as a fixture: setup before use(), cleanup after, in ONE function.
const test = base.extend<{ productPage: ProductPage }>({
  productPage: async ({ page }, use) => {
    console.log('  fixture: setup (only because the test asked for productPage)');
    const productPage = new ProductPage(page);
    await productPage.goto();
    await use(productPage);
    console.log('  fixture: cleanup (same function, after use)');
  },
});

test.describe('with a fixture', { tag: '@session-4' }, () => {
  test('filter by pliers', async ({ productPage }) => {
    // The parameter list says what this test needs.
    await productPage.filterByCategory('Pliers');
    await expect(productPage.productNames.filter({ hasText: /pliers/i }).first()).toBeVisible();
  });

  test('a test that does not need the product page', async ({ page }) => {
    // No productPage in the parameter list → the fixture NEVER runs, the page stays blank.
    // The nav elements from / don't exist because setup never happened.
    await expect(page.getByTestId('nav-home')).not.toBeVisible();
  });
});
