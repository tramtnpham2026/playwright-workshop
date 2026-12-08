import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

// Session 3 · Exercise 2 — page object for a product page (/product/<id>).
// Product ids change when the data is reset, so there is no goto(id): open a product
// the way a user does (see openFromHomePage below).

const CART_URL = /\/api\/carts\/[^/]+$/;

export class ProductPage {
  readonly header: Header;
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly quantity: Locator;
  readonly increaseQuantity: Locator;
  readonly decreaseQuantity: Locator;
  readonly addToCart: Locator;
  readonly addToFavorites: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    // the home page cards and the product page heading share the test id product-name
    this.name = page.getByTestId('product-name');
    this.unitPrice = page.getByTestId('unit-price');
    this.quantity = page.getByRole('spinbutton', { name: 'Quantity' });
    this.increaseQuantity = page.getByRole('button', { name: 'Increase quantity' });
    this.decreaseQuantity = page.getByRole('button', { name: 'Decrease quantity' });
    this.addToCart = page.getByTestId('add-to-cart');
    this.addToFavorites = page.getByTestId('add-to-favorites');
    this.toast = page.getByRole('alert');
  }

  /** The toast with this text (an earlier toast may still be on screen). */
  message(text: string): Locator {
    return this.toast.filter({ hasText: text });
  }

  async openFromHomePage(productName: string) {
    await this.page.goto('/');
    // exact name only: "Hammer" must not also match "Claw Hammer" or "Thor Hammer"
    const exactName = new RegExp(`^\\s*${productName}\\s*$`);
    await this.name.filter({ hasText: exactName }).click();
  }

  async setQuantity(quantity: string) {
    await this.quantity.fill(quantity);
  }

  /** Clicks Add to cart and waits until the API has added the item (the course server is sometimes slow). */
  async addProductToCart() {
    const added = this.page.waitForResponse(
      (res) => res.request().method() === 'POST' && CART_URL.test(res.url()),
    );
    await this.addToCart.click();
    await added;
  }

  async addProductToFavorites() {
    await this.addToFavorites.click();
  }
}
