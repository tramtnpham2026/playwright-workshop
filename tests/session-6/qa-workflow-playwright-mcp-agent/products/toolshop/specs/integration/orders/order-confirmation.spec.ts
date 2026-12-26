// spec: specs/SCRUM-102-homework-test-plan.md (AC6, scenarios 7.1–7.2)
// seed: products/toolshop/seed.spec.ts
// Places 2 real orders per browser per run (one per test). Orders cannot be deleted: run it only when needed.
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { money } from '../../../helpers/price.helper';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe('AC6 – Order Confirmation', {
  tag: ['@toolshop', '@UI', '@orders', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC6, AC3a, BR7' }],
}, () => {
  test('TC-7.1: A guest pays by Credit Card, gets an invoice number and the cart empties', tc('TC-7.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue, guest }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const payment = ui.toolshop.paymentPage;
    await checkout.reachPaymentAsGuest(product, guest);
    await payment.chooseMethod('credit-card');
    await checkout.fillCreditCard();

    // Act: first Confirm, the payment.
    await payment.confirm();

    // Assert
    await expect(payment.elements.successMessageText()).toHaveText(MESSAGES.paymentSuccess);

    // Act: second Confirm, the order. Places one real order.
    await payment.confirm();

    // Assert: BR7, one invoice and an empty cart.
    await expect(payment.elements.orderConfirmationText()).toHaveText(MESSAGES.invoice);
    expect(await payment.readInvoiceNumber()).toMatch(MESSAGES.invoiceNumber);
    await expect(payment.header.elements.cartBadge()).toBeHidden();
  });

  test('TC-7.2: A logged-in customer finds the new invoice under My account → Invoices', tc('TC-7.2'), async ({ ui, checkout, catalogue, customer }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const invoices = ui.toolshop.invoicesPage;
    const street = await checkout.reachPaymentAsCustomer(product, customer);
    await checkout.payWith('bank-transfer');

    // Act: confirms the payment and the order (places one real order), then opens the invoices.
    const invoiceNumber = await checkout.confirmOrder();
    await invoices.open();

    // Assert: the demo account is shared by the cohort, so another order may be on top. The test finds
    // its own invoice by number on the first page (newest first) instead of reading the first row.
    expect(invoiceNumber).toMatch(MESSAGES.invoiceNumber);
    const todayUtc = new Date().toISOString().slice(0, 10);
    await expect(invoices.elements.invoiceRowCells(invoiceNumber)).toHaveText([
      invoiceNumber,
      street,
      new RegExp(`^${todayUtc} \\d{2}:\\d{2}:\\d{2}$`),
      money(product.price),
      'Details',
    ]);
  });
});
