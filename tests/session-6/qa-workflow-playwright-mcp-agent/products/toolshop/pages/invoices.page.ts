import { ToolshopUrls } from '../models/toolshop-urls.const';
import { ToolshopBasePage } from './toolshop-base.page';

/** /account/invoices — the logged-in customer's invoices, newest first, 15 per page (AC6). */
export class InvoicesPage extends ToolshopBasePage {
  elements = {
    invoicesTable: () => this.page.getByRole('table'),
    /** The row of one invoice, found by its number: the shared demo accounts get orders from the whole cohort. */
    invoiceRow: (invoiceNumber: string) =>
      this.page.getByRole('row').filter({ has: this.page.getByRole('cell', { name: invoiceNumber, exact: true }) }),
    /** The cells of that row, in screen order: Invoice Number, Billing Address, Invoice Date, Total, Details. */
    invoiceRowCells: (invoiceNumber: string) => this.elements.invoiceRow(invoiceNumber).getByRole('cell'),
  };

  async open(): Promise<void> {
    await this.goto(ToolshopUrls.invoices);
  }
}
