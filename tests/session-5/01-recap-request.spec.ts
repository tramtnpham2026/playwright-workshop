// Slide "Recap: you already have the tools" — the request fixture and adminApi from Session 4.
import { test, expect } from './fixtures';
import { ADMIN, API_URL } from '../session-4/support/env';

type ProductPage = { current_page: number; data: { id: string; name: string; price: number }[] };

test('product list returns products', { tag: '@session-5' }, async ({ request }) => {
  // Typed response (Playwright 1.63+): json() now returns ProductPage, so body.data is autocompleted.
  const response = await request.get<ProductPage>(`${API_URL}/products`);

  await expect(response).toBeOK(); // any 2xx; on failure it prints the status and the response
  expect(response.headers()['content-type']).toContain('application/json');

  const body = await response.json();
  expect(body.data.length).toBeGreaterThan(0);
  expect(body.data[0]).toHaveProperty('name');
});

test('adminApi from Session 4 is logged in', { tag: '@session-5' }, async ({ adminApi }) => {
  const res = await adminApi.get('/users/me');
  await expect(res).toBeOK();
  expect(await res.json()).toMatchObject({ email: ADMIN.email });
});
