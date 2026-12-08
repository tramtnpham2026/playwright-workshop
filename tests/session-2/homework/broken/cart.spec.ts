import { test, expect } from '@playwright/test';
import { CartPage } from '../../../../pages/cart-page';
import { ProductPage } from '../../../../pages/product-page';

// Session 2 homework — broken suite. Read homework/session-2/README.md first.
// Change test.describe.fixme to test.describe, then make every test pass reliably.
// A test can have MORE THAN ONE problem. Fix them all, with one CAUSE comment per problem.
// Session 3 Part A: the locators now live in page objects (pages/). The waits for the cart API moved into
// ProductPage.addProductToCart(), Header.openCart() and CartPage.removeProduct().

test.describe('homework · cart', () => {
  //  test('removing a product updates the cart total', async ({ page }) => {
  //   await page.goto('/');
  //   await page.getByTestId('product-name').filter({ hasText: 'Combination Pliers' }).click();
  //   await page.getByTestId('add-to-cart').click();
  //   await expect(page.getByTestId('cart-quantity')).toHaveText('1');

  //   await page.goto('/');
  //   await page.getByTestId('product-name').filter({ hasText: /^\s*Claw Hammer\s*$/ }).click();
  //   await page.getByTestId('add-to-cart').click();
  //   await expect(page.getByTestId('cart-quantity')).toHaveText('2');

  //   await page.getByTestId('nav-cart').click();
  //   await expect(page.getByTestId('product-title')).toHaveCount(2);

  //   // the remove button has no accessible name, so it is found inside its row
  //   await page.getByRole('row').filter({ hasText: 'Claw Hammer' }).locator('a.btn-danger').click();

  //   await expect(page.getByTestId('cart-total')).toBeVisible();
  // });

  // CAUSE: timing — the cart icon was checked with the 5 s expect timeout, but adding the item (POST /api/carts/{id}) on the course server sometimes takes longer; wait for the add-item response first
  // CAUSE: timing — after removing a product the list only updates when the cart is re-fetched (GET /api/carts/{id} after the DELETE), which sometimes takes 6–8 s; wait for that response before checking the cart
  // CAUSE: weak assertion — cart-total toBeVisible() passes whatever the total is; check the remaining line, the total and the cart icon after removing
  test('removing a product updates the cart total', async ({ page }) => {
    // a long flow (2 products, cart, remove) against a slow shared server can take more than 30 s
    test.slow();
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.openFromHomePage('Combination Pliers');
    await productPage.addProductToCart();
    await expect(productPage.message('Product added to shopping cart')).toBeVisible();
    await expect(productPage.header.cartQuantity).toHaveText('1');

    await productPage.openFromHomePage('Claw Hammer');
    await productPage.addProductToCart();
    await expect(productPage.message('Product added to shopping cart')).toBeVisible();
    await expect(productPage.header.cartQuantity).toHaveText('2');

    await productPage.header.openCart();
    await expect(cartPage.productTitles).toHaveCount(2);

    await cartPage.removeProduct('Claw Hammer');

    await expect(cartPage.productTitles).toHaveText(['Combination Pliers']);
    await expect(cartPage.total).toHaveText('$14.15');
    await expect(cartPage.header.cartQuantity).toHaveText('1');
  });
});
