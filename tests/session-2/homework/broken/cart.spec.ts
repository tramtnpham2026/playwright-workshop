import { test, expect, type Page } from '@playwright/test';

// Session 2 homework — broken suite. Read homework/session-2/README.md first.
// Change test.describe.fixme to test.describe, then make every test pass reliably.
// A test can have MORE THAN ONE problem. Fix them all, with one CAUSE comment per problem.

const CART_URL = /\/api\/carts\/[^/]+$/;

/** Clicks "Add to cart" and waits until the API has added the item (POST /api/carts/{id}). */
async function addToCart(page: Page) {
  const added = page.waitForResponse((res) => res.request().method() === 'POST' && CART_URL.test(res.url()));
  await page.getByTestId('add-to-cart').click();
  await added;
}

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

    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: 'Combination Pliers' }).click();
    await addToCart(page);
    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart');
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');

    await page.goto('/');
    await page.getByTestId('product-name').filter({ hasText: /^\s*Claw Hammer\s*$/ }).click();
    await addToCart(page);
    await expect(page.getByRole('alert')).toContainText('Product added to shopping cart');
    await expect(page.getByTestId('cart-quantity')).toHaveText('2');

    const cartLoaded = page.waitForResponse((res) => res.request().method() === 'GET' && CART_URL.test(res.url()));
    await page.getByTestId('nav-cart').click();
    await cartLoaded;
    await expect(page.getByTestId('product-title')).toHaveCount(2);

    // only a GET *requested* after the click is the re-fetch with the product removed
    const refetch = page.waitForRequest((req) => req.method() === 'GET' && CART_URL.test(req.url()));
    // the remove button has no accessible name, so it is found inside its row
    await page.getByRole('row').filter({ hasText: 'Claw Hammer' }).locator('a.btn-danger').click();
    await (await refetch).response();

    await expect(page.getByTestId('product-title')).toHaveText(['Combination Pliers']);
    await expect(page.getByTestId('cart-total')).toHaveText('$14.15');
    await expect(page.getByTestId('cart-quantity')).toHaveText('1');
  });
});
