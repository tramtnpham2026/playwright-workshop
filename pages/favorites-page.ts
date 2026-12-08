import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

// Page object for My favorites (/account/favorites).
// Each card's test id contains the product id (favorite-<id>), which changes when the data is reset,
// so a card is found by the product name it shows.

export class FavoritesPage {
  readonly header: Header;
  readonly title: Locator;
  readonly cards: Locator;
  /** The product names of all listed favourites, in page order. */
  readonly productNames: Locator;
  readonly noFavoritesMessage: Locator;

  constructor(private readonly page: Page) {
    this.header = new Header(page);
    this.title = page.getByTestId('page-title');
    this.cards = page.locator('[data-test^="favorite-"]');
    this.productNames = this.cards.getByTestId('product-name');
    this.noFavoritesMessage = page.getByText('There are no favorites yet.');
  }

  /** Clicks the remove (×) button on the card of this product. */
  async removeProduct(productName: string) {
    await this.cards
      .filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) })
      .getByTestId('delete')
      .click();
  }
}
