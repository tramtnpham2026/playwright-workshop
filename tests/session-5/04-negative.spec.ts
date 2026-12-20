// Slide "Negative cases" — status AND body, checked against what Toolshop really returns.
import { test, expect, unique } from './fixtures';
import { API_URL } from '../session-4/support/env';

test.describe('brands: negative cases', { tag: '@session-5' }, () => {
  test('missing name is rejected with 422 and a name error', async ({ request }) => {
    const res = await request.post(`${API_URL}/brands`, { data: { slug: `no-name-${unique()}` } });
    expect(res.status()).toBe(422);
    // A real check: the error is about `name`, and says it is required.
    expect(await res.json()).toMatchObject({ name: [expect.stringContaining('required')] });
  });

  test('a name over 120 characters is rejected, not a 500', async ({ request }) => {
    const res = await request.post(`${API_URL}/brands`, {
      data: { name: 'x'.repeat(121), slug: `long-${unique()}` },
    });
    expect(res.status()).toBe(422);
    expect(await res.json()).toHaveProperty('name');
  });

  test('a duplicate slug is a conflict (409), not a validation error', async ({ request, newBrand }) => {
    const res = await request.post(`${API_URL}/brands`, { data: { name: `Copy ${unique()}`, slug: newBrand.slug } });
    expect(res.status()).toBe(409);
    expect(await res.json()).toHaveProperty('slug');
  });

  test('an unknown id returns 404', async ({ request }) => {
    const res = await request.get(`${API_URL}/brands/does-not-exist`);
    expect(res.status()).toBe(404);
    expect(await res.json()).toHaveProperty('message');
  });

  test('delete without a token is 401', async ({ request, newBrand }) => {
    const res = await request.delete(`${API_URL}/brands/${newBrand.id}`);
    expect(res.status()).toBe(401);
    expect(await res.json()).toEqual({ message: 'Unauthorized' });
  });

  test('delete as a customer is 403', async ({ customerApi, newBrand }) => {
    // customerApi logs in as a brand-new account: never use the shared demo customers for this.
    const res = await customerApi.delete(`/brands/${newBrand.id}`);
    expect(res.status()).toBe(403);
    expect(await res.json()).toEqual({ message: 'Forbidden' });
  });
});

test('wrong password is 401 — on your OWN account only', { tag: '@session-5' }, async ({ request, newCustomer }) => {
  // Customer accounts lock after 3 failed logins (423). Never run this against a shared demo account:
  // one learner's test would lock it for the whole cohort.
  const res = await request.post(`${API_URL}/users/login`, {
    data: { email: newCustomer.email, password: 'Wrong-password-1!' },
  });
  expect(res.status()).toBe(401);
  expect(await res.json()).toHaveProperty('error');
});
