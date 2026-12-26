// Hands-on 3 — negative and auth cases for categories (about 15 min).
import { test, expect } from '../fixtures';

test.fixme('creating a category without a slug is rejected', async ({ request }) => {
  // TODO: expect 422 and an error for `slug` in the body
  expect(request).toBeTruthy();
});

test.fixme('creating a category with an existing slug is a conflict', async ({ request }) => {
  // TODO: create one category, then try again with the same slug. Which status? Which body?
  expect(request).toBeTruthy();
});

test.fixme('a customer cannot delete a category', async ({ customerApi }) => {
  // TODO: create a category first (who may create one?), then delete it with customerApi.
  //       Assert status and body. Remember to clean up with adminApi.
  expect(customerApi).toBeTruthy();
});
