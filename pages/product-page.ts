import type { Locator, Page } from '@playwright/test';

// Session 3 · Exercise 2 — page object for a product page (/product/<id>).
// Product ids change when the data is reset, so there is no goto(id): open a product
// the way a user does (see openFromHomePage below).

export class ProductPage {
  readonly name: Locator;
  readonly addToCart: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    // the home page cards and the product page heading share the test id product-name
    this.name = page.getByTestId('product-name');
    this.addToCart = page.getByTestId('add-to-cart');
    this.toast = page.getByRole('alert');
  }

  async openFromHomePage(productName: string) {
    await this.page.goto('/');
    // exact name only: "Hammer" must not also match "Claw Hammer" or "Thor Hammer"
    const exactName = new RegExp(`^\\s*${productName}\\s*$`);
    await this.name.filter({ hasText: exactName }).click();
  }

  async addProductToCart() {
    await this.addToCart.click();
  }
}
