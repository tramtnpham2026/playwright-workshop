// `ui`: the page registry of a product. shared/ cannot import a product, so the product hands its
// registry in: `createUiTest(pagesRegistry)` in products/<product>/fixtures/<product>.fixture.ts.
import { test as base, type Page } from '@playwright/test';

export function createUiTest<R>(pagesRegistry: (page: Page) => R) {
  return base.extend<{ ui: R }>({
    ui: async ({ page }, use) => {
      // A new registry per test: page objects hold no state across tests.
      await use(pagesRegistry(page));
    },
  });
}
