// HW5-04 — Favourites, both directions: added through the API, removed in the UI.
import { test, expect, type Favourite, type Product } from './hw-fixtures';

test('HW5-04 favourites added through the API are listed, and one removed in the UI is gone from the API', async ({
  customerPage: page,
  customerApi,
  catalog,
  favourites,
}) => {
  let keep: Product;
  let remove: Product;
  let removeFavourite: Favourite;

  await test.step('1. API: as a new customer, add two products to favourites', async () => {
    keep = await catalog.createProduct();
    remove = await catalog.createProduct();
    await favourites.add(keep.id);
    removeFavourite = await favourites.add(remove.id);

    const res = await customerApi.get('/favorites');
    expect(res.status()).toBe(200);
    const list: Favourite[] = await res.json();
    expect(list.map((f) => f.product_id).sort()).toEqual([keep.id, remove.id].sort());
  });

  await test.step('2. UI: My favorites lists both products', async () => {
    await page.goto('/account/favorites');
    await expect(page.getByTestId('page-title')).toHaveText('Favorites');
    await expect(page.getByTestId('product-name')).toHaveCount(2);
    await expect(page.getByTestId('product-name').filter({ hasText: keep.name })).toBeVisible();
    await expect(page.getByTestId('product-name').filter({ hasText: remove.name })).toBeVisible();
  });

  await test.step('3. UI: remove one of them', async () => {
    const card = page.getByTestId(`favorite-${removeFavourite.id}`); // the card's test id uses the FAVOURITE id
    await expect(card).toContainText(remove.name);
    const deleted = page.waitForResponse(
      (r) => r.url().endsWith(`/api/favorites/${removeFavourite.id}`) && r.request().method() === 'DELETE',
    );
    await card.getByTestId('delete').click();
    expect((await deleted).status()).toBe(204);

    await expect(card).toHaveCount(0);
    await expect(page.getByTestId('product-name')).toHaveText([keep.name]);
  });

  await test.step('4. API: only the kept product is still a favourite', async () => {
    const res = await customerApi.get('/favorites');
    expect(res.status()).toBe(200);
    const list: (Favourite & { product: { name: string } })[] = await res.json();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ product_id: keep.id, product: { name: keep.name } });
  });
});
