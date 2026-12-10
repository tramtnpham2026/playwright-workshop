// Slides 10–11 — API fixtures, layered on top of the page-object fixtures from fixtures.ts.
//   adminApi  — a logged-in API client (slide 10)
//   newBrand  — test data created through the API and deleted after the test (slide 11)
import { expect, type APIRequestContext } from '@playwright/test';
import { test as pageTest } from './fixtures';
import { ADMIN, API_URL } from './support/env';

export type Brand = { id: string; name: string; slug: string };

type ApiFixtures = { adminApi: APIRequestContext; newBrand: Brand };

export const test = pageTest.extend<ApiFixtures>({
  adminApi: async ({ playwright, request }, use) => {
    // The config's baseURL is the web app (:4200), so call the API by its full URL.
    const res = await request.post(`${API_URL}/users/login`, {
      data: { email: ADMIN.email, password: ADMIN.password },
    });
    await expect(res).toBeOK();
    const { access_token } = await res.json();

    const api = await playwright.request.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: { Authorization: `Bearer ${access_token}` },
    });
    await use(api); // the test runs here
    await api.dispose(); // cleanup
  },

  newBrand: async ({ adminApi }, use, testInfo) => {
    // Unique per run and per worker: the Toolshop is shared by the whole cohort.
    const id = `${Date.now()}-${testInfo.workerIndex}`;
    const res = await adminApi.post('/brands', {
      data: { name: `Brand ${id}`, slug: `brand-${id}` },
    });
    await expect(res).toBeOK();
    const brand: Brand = await res.json();

    await use(brand); // the test runs here

    // Cleanup runs even if the test failed.
    const del = await adminApi.delete(`/brands/${brand.id}`);
    expect(del.status()).toBe(204);
  },
});

export { expect } from '@playwright/test';
