// Hands-on 3 — negative and auth cases for categories (about 15 min).
import { test, expect, unique } from '../fixtures';
import { ADMIN, API_URL } from '../../session-4/support/env';

// Ids of the categories the tests in this file created. Each worker has its own copy of this list
// and runs its own afterAll, so a worker only deletes what it created.
const createdIds: string[] = [];

// Clean up once, after all tests of this file in this worker — also when a test failed.
// adminApi is a per-test fixture and is not available in afterAll, so log in as admin here.
test.afterAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API_URL });
  const login = await api.post('/users/login', { data: { email: ADMIN.email, password: ADMIN.password } });
  await expect(login).toBeOK();
  const { access_token } = await login.json();

  for (const id of createdIds) {
    const del = await api.delete(`/categories/${id}`, { headers: { Authorization: `Bearer ${access_token}` } });
    expect(del.status(), `delete category ${id}`).toBe(204);
  }
  await api.dispose();
});

test('creating a category without a slug is rejected', async ({ request }) => {
  // TODO: expect 422 and an error for `slug` in the body
  const res = await request.post(`${API_URL}/categories`, { data: { name: `No slug ${unique()}` } });

  expect(res.status()).toBe(422);
  // Observed body: { slug: ['The slug field is required.'] }
  expect(await res.json()).toMatchObject({ slug: [expect.stringContaining('required')] });
});

test('creating a category with an existing slug is a conflict', async ({ request }) => {
  // TODO: create one category, then try again with the same slug. Which status? Which body?
  // ANSWER: 409 Conflict (not 422), body { slug: ['A category already exists with this slug.'] }
  const id = unique();
  const slug = `qa-dup-${id}`;
  const first = await request.post(`${API_URL}/categories`, { data: { name: `QA Dup ${id}`, slug } });
  expect(first.status()).toBe(201);
  createdIds.push((await first.json()).id); // afterAll deletes it

  const again = await request.post(`${API_URL}/categories`, { data: { name: `QA Dup copy ${id}`, slug } });
  expect(again.status()).toBe(409);
  expect(await again.json()).toEqual({ slug: ['A category already exists with this slug.'] });
});

test('a customer cannot delete a category', async ({ customerApi, adminApi }) => {
  // TODO: create a category first (who may create one?), then delete it with customerApi.
  //       Assert status and body. Remember to clean up with adminApi.
  // ANSWER: anyone may create one — POST /categories needs no token (like /brands). Here the admin creates it,
  //         so the test does not depend on that open POST. customerApi is a brand-new account, never a demo one.
  //         Clean-up: afterAll deletes it as admin.
  const id = unique();
  const created = await adminApi.post('/categories', { data: { name: `QA Protected ${id}`, slug: `qa-protected-${id}` } });
  expect(created.status()).toBe(201);
  const { id: categoryId } = await created.json();
  createdIds.push(categoryId);

  const res = await customerApi.delete(`/categories/${categoryId}`);
  expect(res.status()).toBe(403);
  expect(await res.json()).toEqual({ message: 'Forbidden' });

  // The category must still be there.
  await expect(await adminApi.get(`/categories/tree/${categoryId}`)).toBeOK();
});
