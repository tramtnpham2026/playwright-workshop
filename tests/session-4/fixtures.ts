// Slide 7 — a custom fixture: page objects, ready to use.
// Tests import `test` and `expect` from THIS file, not from '@playwright/test'.
import { test as base } from '@playwright/test';
import { LoginPage } from './pages/login-page';
import { ProductPage } from './pages/product-page';

type Pages = { loginPage: LoginPage; productPage: ProductPage };

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page)); // the test runs here
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
});

export { expect } from '@playwright/test';
