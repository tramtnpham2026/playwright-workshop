// spec: specs/SCRUM-102-homework-test-plan.md (AC3, scenarios 3.1–3.3)
// seed: products/toolshop/seed.spec.ts
// Places no order. The rejected sign-in uses an email with no account: a wrong password would lock
// a demo account for the whole cohort.
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { MESSAGES } from '../../../models/checkout-messages.const';
import { createUnknownEmail } from '../../../models/guest.template';

test.describe('AC3 – Sign In (Step 2)', {
  tag: ['@toolshop', '@UI', '@auth', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC3, BR1' }],
}, () => {
  test.beforeEach(async ({ checkout, catalogue }) => {
    // Each test reaches step 2 with its own cart item, not logged in.
    const [product] = await catalogue.inStock();
    await checkout.addToCart(product, 1, 1);
    await checkout.openCart();
    await checkout.proceedFromCart();
  });

  test('TC-3.1: Step 2 shows the two tabs and the sign-in form', tc('TC-3.1'), async ({ ui }) => {
    // Arrange
    const signIn = ui.toolshop.signInStepPage;

    // Act: nothing, step 2 was opened in beforeEach.

    // Assert
    await expect(signIn.elements.signInTab()).toBeVisible();
    await expect(ui.toolshop.guestStepPage.elements.guestTab()).toBeVisible();
    await expect(signIn.elements.emailLabel()).toBeVisible();
    await expect(signIn.elements.passwordLabel()).toBeVisible();
    await expect(signIn.elements.loginButton()).toBeVisible();
    await expect(signIn.elements.registerLink()).toBeVisible();
    await expect(signIn.elements.forgotPasswordLink()).toBeVisible();
  });

  test('TC-3.2: A valid customer signs in and can proceed to checkout', tc('TC-3.2', { tier: '@smoke' }), async ({ ui, customer }) => {
    // Arrange
    const signIn = ui.toolshop.signInStepPage;

    // Act
    await signIn.fillCredentials(customer.email, customer.password);
    await signIn.clickLogin();

    // Assert
    await expect(signIn.elements.greetingText(customer.name)).toBeVisible();
    await expect(signIn.elements.proceedButton()).toBeVisible();
    await expect(signIn.elements.loginErrorText()).toBeHidden();
  });

  test('TC-3.3: An email with no account is rejected and the user stays on the sign-in step', tc('TC-3.3'), async ({ ui, checkout, uniqueId }) => {
    // Arrange
    const signIn = ui.toolshop.signInStepPage;

    // Act: waits for the server's 401, repeating the click only if the shared host dropped the request.
    await checkout.submitRejectedLogin(createUnknownEmail(uniqueId), 'not-the-password-1');

    // Assert
    await expect(signIn.elements.loginErrorText()).toHaveText(MESSAGES.invalidLogin);
    await expect(signIn.elements.loginButton()).toBeVisible();
    await expect(signIn.elements.anyGreetingText()).toBeHidden();
  });
});
