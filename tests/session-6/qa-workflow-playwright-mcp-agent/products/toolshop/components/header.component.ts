import type { Page } from '@playwright/test';

/** The navbar on every Toolshop page: the cart link and its quantity badge. */
export class HeaderComponent {
  constructor(protected page: Page) {}

  private root = () => this.page.getByRole('navigation');

  elements = {
    cartLink: () => this.root().getByRole('link', { name: 'cart' }),
    cartBadge: () => this.root().getByTestId('cart-quantity'),
  };

  /** Opens the cart (checkout step 1) from the navbar. */
  async openCart(): Promise<void> {
    await this.elements.cartLink().click();
  }
}
