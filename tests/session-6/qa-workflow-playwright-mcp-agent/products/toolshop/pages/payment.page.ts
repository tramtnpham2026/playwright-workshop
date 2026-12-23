import type { BankTransfer, CreditCard, GiftCard, Installments, PaymentMethod } from '../models/payment.model';
import { ToolshopBasePage } from './toolshop-base.page';

/** /checkout step 4 — payment and order confirmation (AC5, AC6). */
export class PaymentPage extends ToolshopBasePage {
  elements = {
    paymentHeading: () => this.page.getByRole('heading', { name: 'Payment' }),
    methodSelect: () => this.page.getByRole('combobox', { name: 'Payment Method' }),
    methodOptions: () => this.elements.methodSelect().getByRole('option'),
    installmentsSelect: () => this.page.getByRole('combobox', { name: 'Monthly Installments' }),
    installmentOptions: () => this.elements.installmentsSelect().getByRole('option'),
    /** A payment field by its label: "Credit Card Number", "Bank Name", "Validation Code", … */
    fieldInput: (label: string) => this.page.getByRole('textbox', { name: label, exact: true }),
    anyTextboxInput: () => this.page.getByRole('textbox'),
    /** A field validation message, matched exactly. */
    validationText: (message: string) => this.page.getByText(message, { exact: true }),
    confirmButton: () => this.page.getByRole('button', { name: 'Confirm' }),
    successMessageText: () => this.page.getByTestId('payment-success-message'),
    orderConfirmationText: () => this.page.getByText(/Thanks for your order! Your invoice number is/),
    unknownErrorText: () => this.page.getByText('Unknown error').first(),
  };

  async chooseMethod(method: PaymentMethod): Promise<void> {
    await this.elements.methodSelect().selectOption(method);
  }

  async chooseInstallments(installments: Installments): Promise<void> {
    await this.elements.installmentsSelect().selectOption(installments);
  }

  async fillField(label: string, value: string): Promise<void> {
    await this.elements.fieldInput(label).fill(value);
  }

  /** Types a value and leaves the field, which runs the field validation. */
  async enterAndLeave(label: string, value: string): Promise<void> {
    await this.elements.fieldInput(label).fill(value);
    await this.elements.fieldInput(label).blur();
  }

  async fillCreditCard(card: CreditCard): Promise<void> {
    await this.fillField('Credit Card Number', card.number);
    await this.fillField('Expiration Date', card.expiry);
    await this.fillField('CVV', card.cvv);
    await this.fillField('Card Holder Name', card.holder);
  }

  async fillBankTransfer(bank: BankTransfer): Promise<void> {
    await this.fillField('Bank Name', bank.bankName);
    await this.fillField('Account Name', bank.accountName);
    await this.fillField('Account Number', bank.accountNumber);
  }

  async fillGiftCard(card: GiftCard): Promise<void> {
    await this.fillField('Gift Card Number', card.number);
    await this.fillField('Validation Code', card.validationCode);
  }

  async confirm(): Promise<void> {
    await this.elements.confirmButton().click();
  }

  /** The INV-… number of the order confirmation ('' when there is none). */
  async readInvoiceNumber(): Promise<string> {
    return ((await this.elements.orderConfirmationText().textContent()) ?? '').match(/INV-\d+/)?.[0] ?? '';
  }
}
