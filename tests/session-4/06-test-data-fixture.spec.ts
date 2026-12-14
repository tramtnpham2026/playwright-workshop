// Slide 11 — test data fixture: create through the API, test in the UI or the API, clean up after.
// newBrand → adminApi → request: Playwright sets them up in that order and tears down in reverse.
import { test, expect } from './api-fixtures';
import { ADMIN } from './support/env';

test('admin sees the new brand', { tag: '@session-4' }, async ({ page, loginPage, newBrand }) => {
  // Part 02 replaces these two lines with test.use({ storageState: 'playwright/.auth/admin.json' }).
  await loginPage.goto();
  await loginPage.login(ADMIN.email, ADMIN.password);
  await expect(page).toHaveURL(/admin\/dashboard/);

  await page.goto('/admin/brands');
  await expect(page.getByText(newBrand.name)).toBeVisible();
});

test('API returns the new brand', { tag: '@session-4' }, async ({ adminApi, newBrand }) => {
  const res = await adminApi.get(`/brands/${newBrand.id}`);
  await expect(res).toBeOK();
  console.log('API returned brand:', await res.json());
  expect((await res.json()).name).toBe(newBrand.name);
});

test('every test gets its own brand', { tag: '@session-4' }, async ({ newBrand, adminApi }) => {
  // Unique name per test → parallel workers never collide on the shared Toolshop.
  const res = await adminApi.get('/brands');
  const names: string[] = (await res.json()).map((b: { name: string }) => b.name);
  expect(names.filter((n) => n === newBrand.name)).toHaveLength(1);
});
