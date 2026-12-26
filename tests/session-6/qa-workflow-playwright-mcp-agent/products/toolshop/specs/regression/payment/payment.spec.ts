// spec: specs/SCRUM-102-homework-test-plan.md (AC5, scenarios 6.1–6.7)
// seed: products/toolshop/seed.spec.ts
// Places no order: no test clicks Confirm.
import { tc } from '../../../../../shared/config/tags.config';
import { Wait } from '../../../../../shared/config/timeout.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { INSTALLMENT_LABELS, PAYMENT_ERRORS, PAYMENT_METHOD_LABELS } from '../../../models/checkout-messages.const';
import { createBankTransfer, createCreditCard, createGiftCard } from '../../../models/payment.template';

const CREDIT_CARD_FIELDS = ['Credit Card Number', 'Expiration Date', 'CVV', 'Card Holder Name'];
const BANK_TRANSFER_FIELDS = ['Bank Name', 'Account Name', 'Account Number'];
const GIFT_CARD_FIELDS = ['Gift Card Number', 'Validation Code'];

test.describe('AC5 – Payment Method Selection (Step 4)', {
  tag: ['@toolshop', '@UI', '@payment', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC5, BR6' }],
}, () => {
  test.beforeEach(async ({ checkout, catalogue, guest }) => {
    // Each test reaches step 4 as a new guest with a valid address.
    const [product] = await catalogue.inStock();
    await checkout.reachPaymentAsGuest(product, guest);
  });

  test('TC-6.1: Confirm is disabled until a method is chosen, and the five methods are offered', tc('TC-6.1'), async ({ ui }) => {
    // Arrange
    const payment = ui.toolshop.paymentPage;

    // Act: nothing, step 4 was opened in beforeEach.

    // Assert
    await expect(payment.elements.confirmButton()).toBeDisabled();
    await expect(payment.elements.methodOptions()).toHaveText(PAYMENT_METHOD_LABELS);
  });

  test('TC-6.2: Each payment method shows its own fields', tc('TC-6.2', { tier: '@smoke' }), async ({ ui }) => {
    // Arrange
    const payment = ui.toolshop.paymentPage;
    const expectFields = async (labels: string[]) => {
      await expect(payment.elements.anyTextboxInput()).toHaveCount(labels.length);
      for (const label of labels) await expect(payment.elements.fieldInput(label)).toBeVisible();
    };

    await test.step('Bank Transfer', async () => {
      // Act
      await payment.chooseMethod('bank-transfer');
      // Assert
      await expectFields(BANK_TRANSFER_FIELDS);
    });

    await test.step('Cash on Delivery', async () => {
      await payment.chooseMethod('cash-on-delivery');
      await expectFields([]);
      await expect(payment.elements.installmentsSelect()).toBeHidden();
    });

    await test.step('Credit Card', async () => {
      await payment.chooseMethod('credit-card');
      await expectFields(CREDIT_CARD_FIELDS);
    });

    await test.step('Buy Now Pay Later', async () => {
      await payment.chooseMethod('buy-now-pay-later');
      await expectFields([]);
      await expect(payment.elements.installmentOptions()).toHaveText(INSTALLMENT_LABELS);
    });

    await test.step('Gift Card', async () => {
      await payment.chooseMethod('gift-card');
      await expectFields(GIFT_CARD_FIELDS);
    });

  });

  test('TC-6.3: Invalid Credit Card values show their error and keep Confirm disabled', tc('TC-6.3'), async ({ ui, checkout }) => {
    // Arrange
    const valid = createCreditCard();
    await ui.toolshop.paymentPage.chooseMethod('credit-card');
    await checkout.fillCreditCard();

    // Act + Assert: each invalid value is rejected; the valid value clears the error and enables Confirm.
    for (const [label, invalid, message, validValue] of [
      ['Credit Card Number', '1234567812345678', PAYMENT_ERRORS.cardNumber, valid.number],
      ['Expiration Date', '13/2020', PAYMENT_ERRORS.dateFormat, valid.expiry],
      ['Expiration Date', '12/2020', PAYMENT_ERRORS.datePast, valid.expiry],
      ['CVV', '12', PAYMENT_ERRORS.cvv, valid.cvv],
      ['CVV', 'abc', PAYMENT_ERRORS.cvv, valid.cvv],
      ['CVV', '12345', PAYMENT_ERRORS.cvv, '1234'], // 4 digits, the upper boundary, is accepted
    ] as const) {
      await checkout.expectFieldRejected(label, invalid, message);
      await checkout.expectFieldAccepted(label, validValue, message);
    }
  });

  test('TC-6.4: Invalid Bank Transfer values show their error and keep Confirm disabled', tc('TC-6.4'), async ({ ui, checkout }) => {
    // Arrange
    const valid = createBankTransfer();
    await ui.toolshop.paymentPage.chooseMethod('bank-transfer');
    await checkout.fillBankTransfer();

    // Act + Assert
    for (const [label, invalid, message, validValue] of [
      ['Bank Name', 'Bank 123', PAYMENT_ERRORS.bankName, valid.bankName],
      ['Bank Name', 'Bank@#', PAYMENT_ERRORS.bankName, valid.bankName],
      ['Account Name', 'Guest@#', PAYMENT_ERRORS.accountName, valid.accountName],
      ['Account Number', 'abc123', PAYMENT_ERRORS.accountNumber, valid.accountNumber],
      ['Account Number', '12-34 56', PAYMENT_ERRORS.accountNumber, valid.accountNumber],
    ] as const) {
      await checkout.expectFieldRejected(label, invalid, message);
      await checkout.expectFieldAccepted(label, validValue, message);
    }
  });

  test('TC-6.5: Invalid Gift Card values show their error and keep Confirm disabled', tc('TC-6.5'), async ({ ui, checkout }) => {
    // Arrange
    const valid = createGiftCard();
    await ui.toolshop.paymentPage.chooseMethod('gift-card');
    await checkout.fillGiftCard();

    // Act + Assert. Over-long values are left out: the inputs cut them off (DEF-02).
    for (const [label, invalid, message, validValue] of [
      ['Gift Card Number', '12', PAYMENT_ERRORS.giftCardNumber, valid.number],
      ['Gift Card Number', '1234-5678', PAYMENT_ERRORS.giftCardNumber, valid.number],
      ['Gift Card Number', 'ABC 123', PAYMENT_ERRORS.giftCardNumber, valid.number],
      ['Validation Code', '12', PAYMENT_ERRORS.validationCode, valid.validationCode],
      ['Validation Code', '12-3', PAYMENT_ERRORS.validationCode, valid.validationCode],
    ] as const) {
      await checkout.expectFieldRejected(label, invalid, message);
      await checkout.expectFieldAccepted(label, validValue, message);
    }
  });

  test('TC-6.6: Values are kept when switching to another method and back', tc('TC-6.6'), async ({ ui, checkout }) => {
    // Arrange
    const payment = ui.toolshop.paymentPage;
    const card = createCreditCard();
    const bank = createBankTransfer();
    await payment.chooseMethod('credit-card');
    await checkout.fillCreditCard();

    // Act
    await payment.chooseMethod('bank-transfer');
    await checkout.fillBankTransfer();
    await payment.chooseMethod('credit-card');

    // Assert
    await expect(payment.elements.fieldInput('Credit Card Number')).toHaveValue(card.number);
    await expect(payment.elements.fieldInput('Expiration Date')).toHaveValue(card.expiry);
    await expect(payment.elements.fieldInput('CVV')).toHaveValue(card.cvv);
    await expect(payment.elements.fieldInput('Card Holder Name')).toHaveValue(card.holder);

    // Act
    await payment.chooseMethod('bank-transfer');

    // Assert
    await expect(payment.elements.fieldInput('Bank Name')).toHaveValue(bank.bankName);
    await expect(payment.elements.fieldInput('Account Name')).toHaveValue(bank.accountName);
    await expect(payment.elements.fieldInput('Account Number')).toHaveValue(bank.accountNumber);
  });

  test('TC-6.7: Confirm stays disabled on an untouched Credit Card form', tc('TC-6.7', { issue: 'KI-1: Confirm is enabled on an untouched, empty payment form (SCRUM-102 Known Issue 1).' }), async ({ ui }) => {
    // KI-1: remove test.fail() once Confirm stays disabled until the fields are valid.
    test.fail();
    // Arrange
    const payment = ui.toolshop.paymentPage;

    // Act
    await payment.chooseMethod('credit-card');

    // Assert: the story's expected behaviour.
    await expect(payment.elements.fieldInput('Credit Card Number')).toHaveValue('');
    await expect(payment.elements.confirmButton()).toBeDisabled({ timeout: Wait.SHORT });
  });
});
