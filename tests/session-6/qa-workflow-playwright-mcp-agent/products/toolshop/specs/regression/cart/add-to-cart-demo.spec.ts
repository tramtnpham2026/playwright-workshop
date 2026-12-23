// SCRUM-101 demo (happy path) – AC1: add an in-stock product to the cart.
// Plan: specs/toolshop-checkout-demo-test-plan.md, scenario 1.1. Places no order.
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { money } from '../../../helpers/price.helper';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe('AC1 – Add Product to Cart (demo)', {
  tag: ['@toolshop', '@UI', '@cart', '@SCRUM-101'],
  annotation: [{ type: 'jira', description: 'SCRUM-101' }, { type: 'ac', description: 'AC1, BR2' }],
}, () => {
  test('TC-1.1: Guest adds an in-stock product and sees it in the cart', tc('TC-1.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const productPage = ui.toolshop.productPage;
    const cartPage = ui.toolshop.cartPage;
    await checkout.openProduct(product);

    // Act
    await productPage.addToCart();

    // Assert
    await expect(productPage.toast.elements.messageAlert(MESSAGES.added)).toBeVisible();
    await expect(productPage.header.elements.cartBadge()).toHaveText('1');

    // Act
    await checkout.openCart();

    // Assert
    await expect(cartPage.elements.rowTitleText(product.name)).toHaveText(product.name);
    await expect(cartPage.elements.rowQuantityInput(product.name)).toHaveValue('1');
    await expect(cartPage.elements.cartTotalText()).toHaveText(money(product.price));
  });
});
