import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly productNames: Locator;

  constructor(readonly page: Page) {
    this.productNames = page.getByTestId('product-name');
  }

  async goto() {
    await this.page.goto('/');
  }

  /** Ticks a category in the home page's filter, e.g. 'Hammer', and waits for the list to reload. */
  async filterByCategory(category: string) {
    // Right after the click the OLD list is still on screen. Wait for the filtered list's response,
    // so assertions that follow can't pass on the old list.
    const reloaded = this.page.waitForResponse(
      (res) => res.url().includes('/api/products') && (res.request().postData() ?? '').includes('by_category'),
    );
    await this.page.getByLabel(category, { exact: true }).check();
    await reloaded;
  }
}
