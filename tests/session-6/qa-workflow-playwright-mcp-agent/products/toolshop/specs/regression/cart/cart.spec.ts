// spec: specs/SCRUM-102-homework-test-plan.md (AC2, scenarios 2.1–2.3)
// seed: products/toolshop/seed.spec.ts
// Places no order.
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { lineTotal, money } from '../../../helpers/price.helper';
import { CART_COLUMNS, MESSAGES } from '../../../models/checkout-messages.const';

test.describe('AC2 – Cart Review & Update (Step 1)', {
  tag: ['@toolshop', '@UI', '@cart', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC2, BR4' }],
}, () => {
  test('TC-2.1: Cart shows the columns, each line total and their sum as cart total', tc('TC-2.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [first, second] = await catalogue.inStock(2);
    const cartPage = ui.toolshop.cartPage;
    await checkout.addToCart(first, 2, 2);
    await checkout.addToCart(second, 1, 3);

    // Act
    await checkout.openCart();

    // Assert
    for (const column of CART_COLUMNS) await expect(cartPage.elements.columnHeader(column)).toBeVisible();
    await expect(cartPage.elements.rowLineTotalText(first.name)).toHaveText(money(lineTotal(first.price, 2)));
    await expect(cartPage.elements.rowLineTotalText(second.name)).toHaveText(money(lineTotal(second.price, 1)));
    // BR4: cart total = Σ unit price × quantity, rounded to 2 decimals.
    await expect(cartPage.elements.cartTotalText()).toHaveText(money(lineTotal(first.price, 2) + lineTotal(second.price, 1)));
    await expect(cartPage.elements.continueShoppingButton()).toBeVisible();
    await expect(cartPage.elements.proceedButton()).toBeVisible();
  });

  test('TC-2.2: Changing a quantity updates line total, cart total and badge', tc('TC-2.2'), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const cartPage = ui.toolshop.cartPage;
    await checkout.addToCart(product, 1, 1);
    await checkout.openCart();

    // Act
    await cartPage.changeQuantity(product.name, 3);

    // Assert
    await checkout.expectToast(MESSAGES.updated);
    await expect(cartPage.elements.rowLineTotalText(product.name)).toHaveText(money(lineTotal(product.price, 3)));
    await expect(cartPage.elements.cartTotalText()).toHaveText(money(lineTotal(product.price, 3)));
    await checkout.expectCartBadge('3');
  });

  test('TC-2.3: Deleting an item removes it and updates the total and badge', tc('TC-2.3'), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [removed, kept] = await catalogue.inStock(2);
    const cartPage = ui.toolshop.cartPage;
    await checkout.addToCart(removed, 1, 1);
    await checkout.addToCart(kept, 1, 2);
    await checkout.openCart();

    // Act
    await cartPage.deleteItem(removed.name);

    // Assert
    await checkout.expectToast(MESSAGES.deleted);
    await expect(cartPage.elements.productRow(removed.name)).toHaveCount(0);
    await expect(cartPage.elements.productRow(kept.name)).toBeVisible();
    await expect(cartPage.elements.cartTotalText()).toHaveText(money(kept.price));
    await checkout.expectCartBadge('1');
  });

  test('TC-2.4: An empty cart offers no way to proceed to checkout', tc('TC-2.4'), async ({ ui }) => {
    // Arrange: a new browser context, so the cart is empty.
    const cartPage = ui.toolshop.cartPage;

    // Act
    await cartPage.open();

    // Assert: BR2. The wizard renders, but without a cart table or a Proceed button.
    await expect(cartPage.elements.billingStepLabel()).toBeVisible();
    await expect(cartPage.elements.cartTable()).toBeHidden();
    await expect(cartPage.elements.proceedButton()).toBeHidden();
    await expect(cartPage.header.elements.cartBadge()).toBeHidden();
  });
});
