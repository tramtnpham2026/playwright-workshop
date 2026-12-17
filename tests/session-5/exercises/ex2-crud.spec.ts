// Hands-on 2 — a CRUD flow for categories (about 15 min).
// Read the category endpoints in Swagger first: create, read (/categories/tree/{id}), update, delete.
import { test, expect } from '../fixtures';

test.fixme('category lifecycle', async ({ adminApi }) => {
  // TODO: one test, four test.step blocks: create → read → update → delete.
  //  - Use unique() from ../fixtures for the name and slug.
  //  - Assert the status AND the body at every step.
  //  - After delete, reading the category again must fail. Check which status Toolshop returns.
  expect(adminApi).toBeTruthy();
});
