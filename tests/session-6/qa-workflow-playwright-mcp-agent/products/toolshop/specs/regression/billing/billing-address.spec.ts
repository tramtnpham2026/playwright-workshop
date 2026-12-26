// spec: specs/SCRUM-102-homework-test-plan.md (AC4, scenarios 5.1–5.4)
// seed: products/toolshop/seed.spec.ts
// Places no order.
import { tc } from '../../../../../shared/config/tags.config';
import { Wait } from '../../../../../shared/config/timeout.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { ToolshopApi } from '../../../models/toolshop-urls.const';

test.describe('AC4 – Billing Address (Step 3)', {
  tag: ['@toolshop', '@UI', '@billing', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC4, BR5' }],
}, () => {
  test.beforeEach(async ({ checkout, catalogue, guest }) => {
    // Each test reaches step 3 as a new guest, so the address starts empty.
    const [product] = await catalogue.inStock();
    await checkout.reachBillingAsGuest(product, guest);
  });

  test('TC-5.1: Step 3 shows the six address fields and the lookup hint', tc('TC-5.1'), async ({ ui }) => {
    // Arrange
    const billing = ui.toolshop.billingAddressPage;

    // Act: nothing, step 3 was opened in beforeEach.

    // Assert
    for (const field of billing.elements.addressFields()) await expect(field).toBeVisible();
    await expect(billing.elements.lookupHintText()).toBeVisible();
  });

  test('TC-5.2: The postcode lookup fills Street, City and State, and Proceed opens Payment', tc('TC-5.2', { tier: '@smoke' }), async ({ ui, checkout, page }) => {
    // Arrange
    const billing = ui.toolshop.billingAddressPage;
    const lookupResponse = page.waitForResponse((r) => r.url().includes(ToolshopApi.postcodeLookup) && r.ok());

    // Act: enters country, postal code and house number only, then waits for the lookup to settle.
    await checkout.fillBillingAddress();

    // Assert: the fields hold what the lookup answered, not just any value.
    const found = (await (await lookupResponse).json()) as { street: string; city: string; state: string };
    await expect(billing.elements.streetInput()).toHaveValue(found.street);
    await expect(billing.elements.cityInput()).toHaveValue(found.city);
    await expect(billing.elements.stateInput()).toHaveValue(found.state);
    await expect(billing.elements.proceedButton()).toBeEnabled();

    // Act
    await billing.proceed();

    // Assert
    await expect(ui.toolshop.paymentPage.elements.paymentHeading()).toBeVisible();
  });

  test('TC-5.3: Each empty mandatory field disables Proceed without an inline error', tc('TC-5.3'), async ({ ui, checkout }) => {
    // Arrange
    const billing = ui.toolshop.billingAddressPage;
    await checkout.fillBillingAddress();

    for (const [label, input] of Object.entries(billing.elements.mandatoryTextInputs())) {
      await test.step(`${label} empty`, async () => {
        const value = await input.inputValue();

        // Act
        await input.fill('');
        await input.blur();

        // Assert
        await expect(billing.elements.proceedButton()).toBeDisabled();
        await expect(billing.elements.inlineErrorAlert()).toHaveCount(0);

        // Act: put the value back, so the next field is the only empty one.
        await input.fill(value);
        await input.blur();

        // Assert
        await expect(billing.elements.proceedButton()).toBeEnabled();
      });
    }
  });

  test('TC-5.4: Street is optional', tc('TC-5.4', { issue: 'DEF-01: Street is required by the form although AC4 and BR5 say it is optional.' }), async ({ ui, checkout }) => {
    // DEF-01: remove test.fail() once Street is optional.
    test.fail();
    // Arrange
    const billing = ui.toolshop.billingAddressPage;
    await checkout.fillBillingAddress();

    // Act
    await billing.clearStreet();

    // Assert: BR5, Street is optional.
    await expect(billing.elements.proceedButton()).toBeEnabled({ timeout: Wait.SHORT });
  });
});
