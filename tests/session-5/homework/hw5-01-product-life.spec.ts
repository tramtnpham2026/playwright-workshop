// HW5-01 — A product's whole life, as a shopper sees it.
//
// Caching: GET /products/<id> answers `Cache-Control: max-age=120, public`, so a browser that already opened the
// product page may show the OLD price, or the deleted product, for up to 2 minutes. That is what a returning
// shopper sees, and it is not what this test is about. Each UI check after a change therefore opens a NEW browser
// context (empty cache): that is exactly "a shopper arriving now".
import type { Browser, Page } from '@playwright/test';
import { test, expect, type Product } from './hw-fixtures';
import { API_URL } from '../../session-4/support/env';

/** Opens the product page in a fresh browser context, so nothing comes from the HTTP cache. */
async function openAsNewShopper(browser: Browser, productId: string): Promise<{ page: Page; status: number }> {
  const context = await browser.newContext();
  const page = await context.newPage();
  const productCall = page.waitForResponse((r) => r.url().endsWith(`/api/products/${productId}`));
  await page.goto(`/product/${productId}`);
  return { page, status: (await productCall).status() };
}

test('HW5-01 a product created, changed and deleted through the API, as a shopper sees it', async ({
  page,
  browser,
  request,
  adminApi,
  catalog,
}) => {
  let product: Product;
  const newPrice = 23.75;

  await test.step('1. API: create a brand, a category and a product that uses them', async () => {
    // The catalog fixture created the brand and category (and asserted 201 + body). Now the product.
    product = await catalog.createProduct({ price: 12.5 });

    const read = await request.get(`${API_URL}/products/${product.id}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({
      id: product.id,
      name: product.name,
      price: 12.5,
      brand: { id: catalog.brand.id, name: catalog.brand.name },
      category: { id: catalog.category.id, name: catalog.category.name },
    });
  });

  await test.step('2. UI: the product page shows the name, price and brand', async () => {
    await page.goto(`/product/${product.id}`);
    await expect(page.getByTestId('product-name')).toContainText(product.name);
    await expect(page.getByTestId('unit-price')).toHaveText('12.50');
    await expect(page.getByLabel('brand')).toHaveText(catalog.brand.name);
    await expect(page.getByLabel('category')).toHaveText(catalog.category.name);
  });

  await test.step('3. API: change the price', async () => {
    const updated = await adminApi.put(`/products/${product.id}`, {
      data: catalog.productInput({ name: product.name, description: product.description, price: newPrice }),
    });
    expect(updated.status()).toBe(200);
    expect(await updated.json()).toEqual({ success: true });

    const read = await request.get(`${API_URL}/products/${product.id}`);
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({ id: product.id, name: product.name, price: newPrice });
  });

  await test.step('4. UI: a shopper arriving now sees the new price', async () => {
    const shopper = await openAsNewShopper(browser, product.id);
    expect(shopper.status).toBe(200);
    await expect(shopper.page.getByTestId('product-name')).toContainText(product.name);
    await expect(shopper.page.getByTestId('unit-price')).toHaveText('23.75');
    await shopper.page.context().close();
  });

  await test.step('5. API: delete the product (admin)', async () => {
    const deleted = await adminApi.delete(`/products/${product.id}`);
    expect(deleted.status()).toBe(204);
    expect(await deleted.text()).toBe('');

    const read = await request.get(`${API_URL}/products/${product.id}`);
    expect(read.status()).toBe(404);
    expect(await read.json()).toEqual({ message: 'Requested item not found' });
  });

  await test.step('6. UI: a shopper arriving now no longer sees the product', async () => {
    const shopper = await openAsNewShopper(browser, product.id);
    expect(shopper.status).toBe(404); // what the page got from the server
    await expect(shopper.page.getByRole('heading', { name: 'Related products' })).toBeVisible();
    await expect(shopper.page.getByTestId('product-name')).toHaveCount(0);
    await expect(shopper.page.getByTestId('unit-price')).toHaveCount(0);
    await expect(shopper.page.getByTestId('add-to-cart')).toHaveCount(0);
    await shopper.page.context().close();
  });
});
