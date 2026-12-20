// Hands-on 1 — first requests (about 10 min).
// Remove test.fixme once a test is implemented. Swagger: http://45.77.169.70:8091/api/documentation
import { test, expect } from '../fixtures';
import { API_URL } from '../../session-4/support/env';

type Category = { id: string; name: string; slug: string; sub_categories: Category[] };
type Product = { id: string; name: string; price: number };
type ProductPage = { data: Product[] };

test('GET /categories/tree returns a non-empty list of categories', async ({ request }) => {
  const res = await request.get<Category[]>(`${API_URL}/categories/tree`);

  await expect(res).toBeOK();
  expect(res.headers()['content-type']).toContain('application/json');

  const categories = await res.json();
  expect(categories.length).toBeGreaterThan(0);
  // Every top-level category, and every sub-category under it, has a name and a slug.
  const all = categories.flatMap((c) => [c, ...c.sub_categories]);
  for (const category of all) {
    expect(category, `category ${category.id}`).toMatchObject({
      name: expect.any(String),
      slug: expect.any(String),
    });
    expect(category.name).not.toBe('');
    expect(category.slug).not.toBe('');
  }
});

test('GET /products/{id} returns that product', async ({ request }) => {
  // Don't hard-code an id: ids change when the data is reset. Take the first one from the list.
  const list = await request.get<ProductPage>(`${API_URL}/products`);
  await expect(list).toBeOK();
  const first = (await list.json()).data[0];
  expect(first, 'the product list is not empty').toBeDefined();

  const res = await request.get<Product>(`${API_URL}/products/${first.id}`);
  await expect(res).toBeOK();
  expect(await res.json()).toMatchObject({
    id: first.id,
    name: first.name,
    price: expect.any(Number),
  });
});
