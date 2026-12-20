// Hands-on 4 — layered test (about 10 min).
import { test as base, expect, unique } from '../fixtures';

type Category = { id: string; name: string; slug: string };

// A local fixture: creates the category through the API before the test and deletes it afterwards.
// The code after use() runs even if the test failed, so the shared Toolshop is always cleaned up.
const test = base.extend<{ newCategory: Category }>({
  newCategory: async ({ adminApi }, use) => {
    const id = unique();
    const res = await adminApi.post('/categories', { data: { name: `QA Layered ${id}`, slug: `qa-layered-${id}` } });
    expect(res.status()).toBe(201);
    const category: Category = await res.json();

    await use(category); // the test runs here

    expect((await adminApi.delete(`/categories/${category.id}`)).status()).toBe(204);
  },
});

test.use({ storageState: 'playwright/.auth/admin.json' });

test('a category created through the API shows in the admin categories list', async ({ page, newCategory }) => {
  // TODO: seed a category through adminApi, open /admin/categories, assert it is visible,
  //       and make sure it is deleted afterwards even if the assertion fails (hint: a fixture).
  // ANSWER: the newCategory fixture above seeds it through adminApi and deletes it after use().
  await page.goto('/admin/categories');
  await expect(page.getByRole('row').filter({ hasText: newCategory.name })).toContainText(newCategory.slug);
});
