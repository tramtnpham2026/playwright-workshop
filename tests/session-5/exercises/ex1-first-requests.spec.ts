// Hands-on 1 — first requests (about 10 min).
// Remove test.fixme once a test is implemented. Swagger: http://45.77.169.70:8091/api/documentation
import { test, expect } from '../fixtures';
import { API_URL } from '../../session-4/support/env';

test.fixme('GET /categories/tree returns a non-empty list of categories', async ({ request }) => {
  // TODO: send the request, assert status, content-type, and that each item has a name and a slug
  const res = await request.get(`${API_URL}/categories/tree`);
  expect(res).toBeTruthy();
});

test.fixme('GET /products/{id} returns that product', async ({ request }) => {
  // TODO: take the id of the first product from GET /products, then fetch it by id.
  //       Assert the id and name match, and the price is a number (expect.any(Number)).
  expect(request).toBeTruthy();
});
