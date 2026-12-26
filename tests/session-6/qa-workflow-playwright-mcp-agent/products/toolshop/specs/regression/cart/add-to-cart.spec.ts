// spec: specs/SCRUM-102-homework-test-plan.md (AC1, scenarios 1.1–1.5)
// seed: products/toolshop/seed.spec.ts
// Places no order.
import { tc } from '../../../../../shared/config/tags.config';
import { test, expect } from '../../../fixtures/toolshop.fixture';
import { money } from '../../../helpers/price.helper';
import { MESSAGES } from '../../../models/checkout-messages.const';

test.describe('AC1 – Add Product to Cart', {
  tag: ['@toolshop', '@UI', '@cart', '@SCRUM-102'],
  annotation: [{ type: 'jira', description: 'SCRUM-102' }, { type: 'ac', description: 'AC1, BR3, BR8' }],
}, () => {
  test('TC-1.1: Product page shows name, price, description, quantity 1 and an enabled Add to cart', tc('TC-1.1', { tier: '@smoke' }), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const productPage = ui.toolshop.productPage;

    // Act
    await checkout.openProduct(product);

    // Assert
    await expect(productPage.elements.productHeading(product.name)).toBeVisible();
    await expect(productPage.elements.priceText(money(product.price))).toBeVisible();
    await expect(productPage.elements.descriptionText(product.description)).toBeVisible();
    await expect(productPage.elements.quantityInput()).toHaveValue('1');
    await expect(productPage.elements.addToCartButton()).toBeEnabled();
  });

  test('TC-1.2: Adding a quantity above 1 updates the badge to that quantity', tc('TC-1.2'), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const productPage = ui.toolshop.productPage;
    await checkout.openProduct(product);

    // Act
    await productPage.setQuantity(3);
    await productPage.addToCart();

    // Assert
    await expect(productPage.toast.elements.messageAlert(MESSAGES.added)).toBeVisible();
    await expect(productPage.header.elements.cartBadge()).toHaveText('3');
    await checkout.openCart();
    await expect(ui.toolshop.cartPage.elements.rowQuantityInput(product.name)).toHaveValue('3');
  });

  test('TC-1.3: The badge shows the total quantity across products', tc('TC-1.3'), async ({ checkout, catalogue }) => {
    // Arrange
    const [first, second] = await catalogue.inStock(2);

    // Act
    await checkout.addToCart(first, 2);
    await checkout.expectCartBadge('2');
    await checkout.addToCart(second, 1);

    // Assert
    await checkout.expectCartBadge('3');
  });

  test('TC-1.4: An out-of-stock product cannot be added to the cart', tc('TC-1.4'), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const product = await catalogue.outOfStock();
    const productPage = ui.toolshop.productPage;

    // Act
    await checkout.openProduct(product);

    // Assert
    await expect(productPage.elements.outOfStockLabel()).toBeVisible();
    await expect(productPage.elements.addToCartButton()).toBeDisabled();
  });

  test('TC-1.5: A quantity above 99 is limited to 99 when the field is left', tc('TC-1.5'), async ({ ui, checkout, catalogue }) => {
    // Arrange
    const [product] = await catalogue.inStock();
    const productPage = ui.toolshop.productPage;
    await checkout.openProduct(product);

    // Act
    await productPage.setQuantity(100);

    // Assert
    await expect(productPage.elements.quantityInput()).toHaveValue('99');
  });
});
