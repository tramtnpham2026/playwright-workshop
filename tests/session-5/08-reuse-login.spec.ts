// Slide "Three ways to get an APIRequestContext" — reusing a login between the API and the browser.
// Toolshop keeps its login token in localStorage ('auth-token'), not in a cookie.
// So page.request does NOT carry the login for Toolshop: we move the token ourselves.
import { test, expect } from './fixtures';
import { API_URL } from '../session-4/support/env';

test('API login → the browser starts logged in', { tag: '@session-5' }, async ({ page, request, newCustomer }) => {
  const login = await request.post(`${API_URL}/users/login`, {
    data: { email: newCustomer.email, password: newCustomer.password },
  });
  await expect(login).toBeOK();
  const { access_token } = await login.json();

  // Runs before the page's own scripts, so the app finds the token on load.
  await page.addInitScript((token) => localStorage.setItem('auth-token', token), access_token);
  await page.goto('/account');
  await expect(page).toHaveURL(/\/account/); // not sent to /auth/login
  await expect(page.getByTestId('page-title')).toBeVisible();
});

test('browser login → reuse its token for API calls', { tag: '@session-5' }, async ({ page, playwright, newCustomer }) => {
  await page.goto('/auth/login');
  await page.getByLabel('Email address').fill(newCustomer.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(newCustomer.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/account/);

  const token = await page.evaluate(() => localStorage.getItem('auth-token'));
  const api = await playwright.request.newContext({
    baseURL: API_URL,
    extraHTTPHeaders: { Authorization: `Bearer ${token}` },
  });
  const me = await api.get('/users/me');
  await expect(me).toBeOK();
  expect((await me.json()).email).toBe(newCustomer.email);
  await api.dispose();
});

test('page.request shares cookies — and Toolshop has none to share', { tag: '@session-5' }, async ({ page, newCustomer }) => {
  await page.goto('/auth/login');
  await page.getByLabel('Email address').fill(newCustomer.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(newCustomer.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/account/);

  // The browser is logged in, but page.request only sends cookies — no Authorization header.
  const me = await page.request.get(`${API_URL}/users/me`);
  expect(me.status()).toBe(401);
});
