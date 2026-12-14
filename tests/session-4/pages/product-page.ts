import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly productNames: Locator;

  constructor(readonly page: Page) {
    this.searchBox = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.productNames = page.getByTestId('product-name');
  }

  async goto() {
    await this.page.goto('/');
  }

  async search(term: string) {
    await this.searchBox.fill(term);
    await this.searchButton.click();
  }
}
