import type { Locator, Page } from '@playwright/test';

// Session 3 · Exercise 2 — page object for a product page (/product/<id>).
// Product ids change when the data is reset, so there is no goto(id): open a product
// the way a user does (see openFromHomePage below).

export class ProductPage {
  readonly name: Locator;
  readonly addToCart: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    // TODO: replace these placeholders with the real locators
    this.name = page.getByTestId('TODO');
    this.addToCart = page.getByTestId('TODO');
    this.toast = page.getByRole('alert');
  }

  async openFromHomePage(productName: string) {
    // TODO: go to the home page and click the product card with this name
    void productName;
  }

  async addProductToCart() {
    // TODO: click Add to cart
  }
}
