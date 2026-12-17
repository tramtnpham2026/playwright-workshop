// Slide "API settings in one place" — baseURL and headers set once, so tests use short paths.
// The repo config's baseURL is the web app (:4200). test.use() overrides it for THIS file only,
// so the API tests stay in the `chromium` project that CI already runs.
import { test, expect } from './fixtures';
import { API_URL } from '../session-4/support/env';

test.use({
  baseURL: API_URL,
  extraHTTPHeaders: { Accept: 'application/json' },
});

test('relative paths go to the API', { tag: '@session-5' }, async ({ request }) => {
  const res = await request.get('/brands'); // → http://45.77.169.70:8091/brands
  await expect(res).toBeOK();
  expect(Array.isArray(await res.json())).toBe(true);
});

test('query strings with params', { tag: '@session-5' }, async ({ request }) => {
  const res = await request.get('/products', { params: { page: 2 } });
  await expect(res).toBeOK();
  expect((await res.json()).current_page).toBe(2);
});
