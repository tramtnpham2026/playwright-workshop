import { ToolshopUrls } from '../models/toolshop-urls.const';
import { ToolshopBasePage } from './toolshop-base.page';

/** /product/:id — the product detail page (AC1). */
export class ProductPage extends ToolshopBasePage {
  elements = {
    productHeading: (name: string) => this.page.getByRole('heading', { level: 1, name }),
    /** Exact text, e.g. "$14.15". */
    priceText: (formatted: string) => this.page.getByText(formatted, { exact: true }),
    /** The description is long; matched on its first 40 characters. */
    descriptionText: (description: string) => this.page.getByText(description.slice(0, 40)),
    quantityInput: () => this.page.getByRole('spinbutton', { name: 'Quantity' }),
    addToCartButton: () => this.page.getByRole('button', { name: 'Add to cart' }),
    outOfStockLabel: () => this.page.getByText('Out of stock'),
  };

  async open(productId: string): Promise<void> {
    await this.goto(ToolshopUrls.product(productId));
  }

  /** Types a quantity and leaves the field, so the page applies its 1–99 limits. */
  async setQuantity(quantity: number): Promise<void> {
    await this.elements.quantityInput().fill(String(quantity));
    await this.elements.quantityInput().blur();
  }

  async addToCart(): Promise<void> {
    await this.elements.addToCartButton().click();
  }
}
