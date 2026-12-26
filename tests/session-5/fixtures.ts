// Session 5 fixtures — built on Session 4's api-fixtures.ts, so `adminApi` and `newBrand` work here too.
//   newCustomer  — a brand-new customer account, registered through the API (never the shared demo accounts)
//   customerApi  — an API client logged in as that new customer
import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { test as s4 } from '../session-4/api-fixtures';
import { API_URL } from '../session-4/support/env';

export type Brand = { id: string; name: string; slug: string };
export type Customer = { email: string; password: string; first_name: string; last_name: string };

/** A short random id. Safe across parallel workers — unlike calling Date.now() twice. */
export const unique = () => randomUUID().slice(0, 8);

type Fixtures = { newCustomer: Customer; customerApi: APIRequestContext };

export const test = s4.extend<Fixtures>({
  newCustomer: async ({ request }, use) => {
    const id = unique();
    const customer: Customer = {
      first_name: 'QA',
      last_name: `S5-${id}`,
      email: `qa-s5-${id}@example.com`,
      // Toolshop's rules: 8+ chars, upper and lower case, a number and a symbol.
      password: `Qa-${id}!9Zx`,
    };
    const res = await request.post(`${API_URL}/users/register`, {
      data: {
        ...customer,
        dob: '1990-01-01',
        phone: '0123456789',
        address: { street: 'Test street 1', city: 'Springfield', state: 'IL', country: 'US', postal_code: '62701' },
      },
    });
    await expect(res).toBeOK();
    await use(customer);
    // No cleanup: customers can't delete themselves; the course Toolshop is reset between cohorts.
  },

  customerApi: async ({ playwright, newCustomer }, use) => {
    const anon = await playwright.request.newContext({ baseURL: API_URL });
    const login = await anon.post('/users/login', {
      data: { email: newCustomer.email, password: newCustomer.password },
    });
    await expect(login).toBeOK();
    const { access_token } = await login.json();
    await anon.dispose();

    const api = await playwright.request.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: { Authorization: `Bearer ${access_token}` },
    });
    await use(api);
    await api.dispose();
  },
});

export { expect } from '@playwright/test';
