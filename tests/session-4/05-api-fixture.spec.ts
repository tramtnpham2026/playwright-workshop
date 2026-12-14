// Slide 10 — adminApi: a logged-in API client, provided by a fixture (see api-fixtures.ts).
import { test, expect } from './api-fixtures';
import { ADMIN } from './support/env';

test('adminApi is already logged in', { tag: '@session-4' }, async ({ adminApi }) => {
  // No login code in the test: the fixture did it and added the Authorization header.
  const res = await adminApi.get('/users/me');
  await expect(res).toBeOK();
  expect((await res.json()).email).toBe(ADMIN.email);
});

test('adminApi uses the API baseURL', { tag: '@session-4' }, async ({ adminApi }) => {
  // Relative paths go to API_URL, not to the web app's baseURL.
  const res = await adminApi.get('/brands');
  await expect(res).toBeOK();
  expect(Array.isArray(await res.json())).toBe(true);
});
