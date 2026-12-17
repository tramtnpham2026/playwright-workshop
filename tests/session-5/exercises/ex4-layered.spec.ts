// Hands-on 4 — layered test (about 10 min).
import { test, expect } from '../fixtures';

test.use({ storageState: 'playwright/.auth/admin.json' });

test.fixme('a category created through the API shows in the admin categories list', async ({ page, adminApi }) => {
  // TODO: seed a category through adminApi, open /admin/categories, assert it is visible,
  //       and make sure it is deleted afterwards even if the assertion fails (hint: a fixture).
  expect(page).toBeTruthy();
  expect(adminApi).toBeTruthy();
});
