// spec: specs/SCRUM-102-homework-test-plan.md (AC3a, scenarios 4.1–4.4)
// seed: products/toolshop/seed.spec.ts
// Places no order (the guest order is in integration/orders/order-confirmation.spec.ts).
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe('AC3a – Guest Checkout (Step 2)', {
  tag: ['@toolshop', '@UI', '@guest', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC3a, BR1' }],
}, () => {
  test.beforeEach(async ({ ui, checkout, catalogue }) => {
    // Each test reaches step 2 with its own cart item and opens the guest tab.
    const [product] = await catalogue.inStock();
    await checkout.addToCart(product, 1, 1);
    await checkout.openCart();
    await checkout.proceedFromCart();
    await ui.toolshop.guestStepPage.openTab();
  });

  test('TC-4.1: The guest tab shows the hint, the three fields and the button', tc('TC-4.1'), async ({ ui }) => {
    // Arrange
    const guestStep = ui.toolshop.guestStepPage;

    // Act: nothing, the tab was opened in beforeEach.

    // Assert
    await expect(guestStep.elements.hintText()).toBeVisible();
    await expect(guestStep.elements.emailInput()).toBeVisible();
    await expect(guestStep.elements.firstNameLabel()).toBeVisible();
    await expect(guestStep.elements.firstNameInput()).toBeVisible();
    await expect(guestStep.elements.lastNameLabel()).toBeVisible();
    await expect(guestStep.elements.lastNameInput()).toBeVisible();
    await expect(guestStep.elements.submitButton()).toBeVisible();
  });

  test('TC-4.2: Empty fields show the three required errors and stay on step 2', tc('TC-4.2'), async ({ ui }) => {
    // Arrange
    const guestStep = ui.toolshop.guestStepPage;

    // Act
    await guestStep.submit({});

    // Assert
    await expect(guestStep.elements.emailErrorText()).toHaveText(MESSAGES.guestEmailRequired);
    await expect(guestStep.elements.firstNameErrorText()).toHaveText(MESSAGES.guestFirstNameRequired);
    await expect(guestStep.elements.lastNameErrorText()).toHaveText(MESSAGES.guestLastNameRequired);
    await expect(guestStep.elements.anyConfirmationText()).toBeHidden();
    await expect(guestStep.elements.submitButton()).toBeVisible();
  });

  test('TC-4.3: An invalid email shows a format error', tc('TC-4.3'), async ({ ui, guest }) => {
    // Arrange
    const guestStep = ui.toolshop.guestStepPage;

    // Act
    await guestStep.submit({ ...guest, email: 'not-an-email' });

    // Assert
    await expect(guestStep.elements.emailErrorText()).toHaveText(MESSAGES.guestEmailInvalid);
    await expect(guestStep.elements.anyConfirmationText()).toBeHidden();
  });

  test('TC-4.4: A valid guest is confirmed and step 3 starts with an empty address', tc('TC-4.4', { tier: '@smoke' }), async ({ ui, checkout, guest }) => {
    // Arrange
    const guestStep = ui.toolshop.guestStepPage;

    // Act
    await guestStep.submit(guest);

    // Assert
    await expect(guestStep.elements.confirmationText(guest)).toBeVisible();
    await expect(guestStep.elements.proceedButton()).toBeVisible();

    // Act
    await checkout.proceedAsGuestToBilling();

    // Assert: no pre-filled values for a guest.
    for (const field of ui.toolshop.billingAddressPage.elements.addressFields()) await expect(field).toHaveValue('');
  });
});
