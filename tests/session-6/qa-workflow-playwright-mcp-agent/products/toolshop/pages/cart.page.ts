import { ToolshopUrls } from '../models/toolshop-urls.const';
import { ToolshopBasePage } from './toolshop-base.page';

/** /checkout step 1 — the cart (AC2). */
export class CartPage extends ToolshopBasePage {
  elements = {
    cartTable: () => this.page.getByRole('table'),
    columnHeader: (name: string) => this.page.getByRole('columnheader', { name, exact: true }),
    /** A product's row, found through its labelled quantity field ("Quantity for <name>"). */
    productRow: (name: string) =>
      this.page.getByRole('row').filter({
        has: this.page.getByRole('spinbutton', { name: `Quantity for ${name}`, exact: true }),
      }),
    rowTitleText: (name: string) => this.elements.productRow(name).getByTestId('product-title'),
    rowQuantityInput: (name: string) => this.elements.productRow(name).getByRole('spinbutton'),
    rowUnitPriceText: (name: string) => this.elements.productRow(name).getByTestId('product-price'),
    rowLineTotalText: (name: string) => this.elements.productRow(name).getByTestId('line-price'),
    // CSS: the red delete button has no data-test, role name or label; it is scoped to its row.
    rowDeleteButton: (name: string) => this.elements.productRow(name).locator('.btn-danger'),
    cartTotalText: () => this.page.getByTestId('cart-total'),
    continueShoppingButton: () => this.page.getByRole('button', { name: 'Continue Shopping' }),
    proceedButton: () => this.page.getByTestId('proceed-1'),
    /** Wizard step label; rendered even when the cart is empty. */
    billingStepLabel: () => this.page.getByText('Billing Address', { exact: true }),
  };

  /** Opens /checkout directly (used for the empty-cart case). */
  async open(): Promise<void> {
    await this.goto(ToolshopUrls.checkout);
  }

  /** Types a quantity in a row and leaves the field (Tab), which saves it. */
  async changeQuantity(productName: string, quantity: number): Promise<void> {
    await this.elements.rowQuantityInput(productName).fill(String(quantity));
    await this.elements.rowQuantityInput(productName).press('Tab');
  }

  async deleteItem(productName: string): Promise<void> {
    await this.elements.rowDeleteButton(productName).click();
  }

  async continueShopping(): Promise<void> {
    await this.elements.continueShoppingButton().click();
  }

  async proceed(): Promise<void> {
    await this.elements.proceedButton().click();
  }

  /** The cart total exactly as shown, e.g. "$14.15". */
  async readTotal(): Promise<string> {
    return ((await this.elements.cartTotalText().textContent()) ?? '').trim();
  }
}
