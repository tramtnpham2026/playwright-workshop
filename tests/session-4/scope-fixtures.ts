// Slide 12 — worker fixtures and automatic fixtures.
// Kept in its own file on purpose: noPageErrors is auto and uses `page`, so every test that
// imports this `test` gets a browser — even pure API tests. Don't mix it into api-fixtures.ts.
import { test as base, expect } from '@playwright/test';
import { API_URL, CUSTOMER } from './support/env';

type TestFixtures = { noPageErrors: void };
type WorkerFixtures = { apiToken: string };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Built once per worker process and shared by every test that worker runs.
  // Worker fixtures may only use worker fixtures: `playwright` yes, `request`/`page` no.
  // Toolshop tokens expire after 5 minutes — fine for a demo, risky for a long suite.
  apiToken: [
    async ({ playwright }, use, workerInfo) => {
      console.log(`[worker ${workerInfo.workerIndex}] apiToken: logging in (once)`);
      const api = await playwright.request.newContext({ baseURL: API_URL });
      const res = await api.post('/users/login', { data: CUSTOMER });
      await expect(res).toBeOK();
      await use((await res.json()).access_token);
      await api.dispose();
      console.log(`[worker ${workerInfo.workerIndex}] apiToken: disposed`);
    },
    { scope: 'worker' },
  ],

  // Runs for every test, even when no test asks for it by name.
  noPageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await use();
      expect(errors, 'uncaught JavaScript errors on the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
