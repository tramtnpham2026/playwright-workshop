// Assignment 1, code task — a test-data fixture: a brand-new customer account.
//   newCustomer — registered through the API before the test, deleted by the admin after the test.
// It extends the page-object fixtures from ../fixtures, so a test can ask for loginPage and newCustomer together.
import { randomUUID } from 'node:crypto';
import { test as pageTest, expect } from '../fixtures';
import { ADMIN, API_URL } from '../support/env';

export type Customer = { id: string; firstName: string; lastName: string; email: string; password: string };

export const test = pageTest.extend<{ newCustomer: Customer }>({
  newCustomer: async ({ request }, use) => {
    // Setup: a unique account, so parallel workers and other trainees on the shared server never collide.
    // The password has upper, lower, digit and symbol and is random, so the "data leak" check never rejects it.
    const id = randomUUID().replace(/-/g, '').slice(0, 12);
    const customer = {
      firstName: 'Qa',
      lastName: `Fixture ${id.slice(0, 4)}`,
      email: `qa-${id}@example.com`,
      password: `Qa!${id}Z9`,
    };
    const registered = await request.post(`${API_URL}/users/register`, {
      data: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        dob: '1990-01-15',
        phone: '0901234567',
        email: customer.email,
        password: customer.password,
        address: {
          street: 'Nguyen Hue',
          house_number: '12',
          city: 'Ho Chi Minh City',
          state: 'Ho Chi Minh',
          country: 'VN',
          postal_code: '700000',
        },
      },
    });
    await expect(registered).toBeOK();
    const { id: userId } = await registered.json();

    await use({ id: userId, ...customer }); // the test runs here

    // Cleanup — runs even when the test failed: the admin deletes the account again.
    const login = await request.post(`${API_URL}/users/login`, { data: ADMIN });
    await expect(login).toBeOK();
    const { access_token } = await login.json();
    const deleted = await request.delete(`${API_URL}/users/${userId}`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    expect(deleted.status(), 'the test account was deleted').toBe(204);
  },
});

export { expect };
