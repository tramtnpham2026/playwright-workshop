import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

// Page object for the cart (the first step of /checkout). Open it with header.openCart().

const CART_URL = /\/api\/carts\/[^/]+$/;

export class CartPage {
  readonly header: Header;
  readonly productTitles: Locator;
  readonly total: Locator;
  readonly emptyMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly toast: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.productTitles = page.getByTestId('product-title');
    this.total = page.getByTestId('cart-total');
    this.emptyMessage = page.getByText('The cart is empty. Nothing to display.');
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Proceed to checkout' });
    this.toast = page.getByRole('alert');
  }

  /** The toast with this text (an earlier toast may still be on screen). */
  message(text: string): Locator {
    return this.toast.filter({ hasText: text });
  }

  /** The table row of one product. */
  row(productName: string): Locator {
    return this.page.getByRole('row').filter({ hasText: productName });
  }

  linePrice(productName: string): Locator {
    return this.row(productName).getByTestId('line-price');
  }

  quantityFor(productName: string): Locator {
    return this.page.getByRole('spinbutton', { name: `Quantity for ${productName}` });
  }

  /** Types a new quantity and leaves the field, which sends the update. */
  async changeQuantity(productName: string, quantity: string) {
    await this.quantityFor(productName).fill(quantity);
    await this.quantityFor(productName).press('Tab');
  }

  /**
   * Clicks the remove button of a product and waits for the cart to be re-fetched (GET after the DELETE),
   * which sometimes takes 6–8 s on the course server.
   * The remove button is an <a> with only an icon — no text, aria-label or test id — so it is the only <a>
   * in the product's row.
   */
  async removeProduct(productName: string) {
    const refetch = this.page.waitForRequest((req) => req.method() === 'GET' && CART_URL.test(req.url()));
    await this.row(productName).locator('a').click();
    await (await refetch).response();
  }

  /** Reloads the page and waits for the cart the server saved. */
  async reload() {
    const reloaded = this.page.waitForResponse(
      (res) => res.request().method() === 'GET' && CART_URL.test(res.url()),
    );
    await this.page.reload();
    await reloaded;
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
  }
}
