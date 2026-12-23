// SCRUM-101 demo (happy path) – AC2: guest checkout and billing address; AC3: pay and receive the
// order confirmation. Plan: specs/toolshop-checkout-demo-test-plan.md, scenarios 2.1 and 3.1.
// Only TC-3.1 places an order (one per browser per run); TC-2.1 stops on the Payment step.
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe('AC2 – Guest Checkout and Billing Address (demo)', {
  tag: ['@toolshop', '@UI', '@orders', '@SCRUM-101'],
  annotation: [{ type: 'jira', description: 'SCRUM-101' }, { type: 'ac', description: 'AC2, BR1' }],
}, () => {
  test('TC-2.1: Guest continues to the Payment step with a looked-up billing address', tc('TC-2.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue, guest }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const guestStep = ui.toolshop.guestStepPage;
    const billing = ui.toolshop.billingAddressPage;
    await checkout.addToCart(product, 1, 1);
    await checkout.openCart();
    await checkout.proceedFromCart();

    // Act
    await guestStep.openTab();
    await guestStep.submit(guest);

    // Assert
    await expect(guestStep.elements.confirmationText(guest)).toBeVisible();
    await expect(guestStep.elements.proceedButton()).toBeVisible();

    // Act
    await checkout.proceedAsGuestToBilling();
    await checkout.fillBillingAddress();

    // Assert
    await expect(billing.elements.streetInput()).not.toHaveValue('');
    await expect(billing.elements.cityInput()).not.toHaveValue('');
    await expect(billing.elements.stateInput()).not.toHaveValue('');
    await expect(billing.elements.proceedButton()).toBeEnabled();

    // Act
    await billing.proceed();

    // Assert
    await expect(ui.toolshop.paymentPage.elements.paymentHeading()).toBeVisible();
    await expect(ui.toolshop.paymentPage.elements.methodSelect()).toBeVisible();
  });
});

test.describe('AC3 – Pay and Receive the Order Confirmation (demo)', {
  tag: ['@toolshop', '@UI', '@orders', '@SCRUM-101'],
  annotation: [{ type: 'jira', description: 'SCRUM-101' }, { type: 'ac', description: 'AC3, BR3' }],
}, () => {
  test('TC-3.1: Guest pays with Cash on Delivery and receives an invoice number', tc('TC-3.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue, guest }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const paymentPage = ui.toolshop.paymentPage;
    await checkout.reachPaymentAsGuest(product, guest);

    // Act
    await checkout.payWith('cash-on-delivery');
    // Clicks Confirm twice: "Payment was successful", then the invoice. Places one real order.
    const invoiceNumber = await checkout.confirmOrder();

    // Assert
    await expect(paymentPage.elements.orderConfirmationText()).toHaveText(MESSAGES.invoice);
    expect(invoiceNumber).toMatch(MESSAGES.invoiceNumber);
    await expect(paymentPage.header.elements.cartBadge()).toBeHidden();
  });
});
