// Slide 20 — Mock server errors to test error handling.
// Use page.route() to simulate 500, 401, 403, and other HTTP errors
// to verify your UI handles failures gracefully.
import { test, expect } from '@playwright/test';

test.describe('mock server errors', { tag: '@session-4' }, () => {
  test('handle 500 Server Error on product fetch', async ({ page }) => {
    // Intercept the product API and respond with a 500 error.
    await page.route('**/api/products*', (route) => {
      return route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Internal server error',
          message: 'Failed to fetch products',
        }),
      });
    });

    await page.goto('/');

    // The UI should show an error message or empty state, not crash.
    // Look for error indicators in the page (error message, spinner stopped, etc.)
    // For now, just verify the page loads (doesn't crash on 500).
    await expect(page).toHaveURL('/');
  });

  test('handle 401 Unauthorized error on protected endpoint', async ({ page }) => {
    // Intercept a protected API endpoint and respond with 401.
    await page.route('**/api/account*', (route) => {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Unauthorized',
          message: 'No valid authentication token',
        }),
      });
    });

    await page.goto('/');

    // If the page tries to fetch account info and gets 401,
    // it should handle it (maybe redirect to login, show error, etc.)
    await expect(page).toHaveURL('/');
  });

  test('handle 403 Forbidden error', async ({ page }) => {
    // Intercept the admin dashboard and respond with 403 Forbidden.
    await page.route('**/api/admin/dashboard*', (route) => {
      return route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Forbidden',
          message: 'You do not have permission to access this resource',
        }),
      });
    });

    // Try to access a protected admin page
    await page.goto('/admin/dashboard');

    // The UI should handle 403 gracefully (show forbidden message, redirect, etc.)
    // Just verify it doesn't crash.
    await expect(page.getByTestId('nav-home')).toBeVisible(); // the app is still rendered, it did not crash
  });

  test('handle 404 Not Found error', async ({ page }) => {
    // Intercept a specific product and respond with 404.
    await page.route('**/api/products/nonexistent*', (route) => {
      return route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Not found',
          message: 'Product does not exist',
        }),
      });
    });

    // Try to view a product that doesn't exist
    await page.goto('/product/nonexistent');

    // The UI should show a "not found" message, not crash.
    await expect(page.getByTestId('nav-home')).toBeVisible(); // the app is still rendered, it did not crash
  });

  test('handle 503 Service Unavailable error', async ({ page }) => {
    // Mock a server that is temporarily unavailable.
    await page.route('**/api/products*', (route) => {
      return route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Service unavailable',
          message: 'Server is temporarily down for maintenance',
        }),
      });
    });

    await page.goto('/');

    // The UI should handle the error gracefully.
    // This tests resilience when the backend is down.
    await expect(page.getByTestId('nav-home')).toBeVisible(); // the app is still rendered, it did not crash
  });

  test('simulate network error (connection refused)', async ({ page }) => {
    // Abort the request (simulates connection refused, timeout, etc.)
    await page.route('**/api/products*', (route) => {
      return route.abort('failed');
    });

    await page.goto('/');

    // With no network connection to the API, the UI should handle it.
    // Test that the page doesn't crash from a network error.
    await expect(page.getByTestId('nav-home')).toBeVisible(); // the app is still rendered, it did not crash
  });

  test('simulate network timeout', async ({ page }) => {
    // Abort with 'timedout' to simulate a slow/hanging request.
    await page.route('**/api/products*', (route) => {
      return route.abort('timedout');
    });

    await page.goto('/');

    // Test that the UI handles timeout gracefully (shows spinner, error, retry option, etc.)
    await expect(page.getByTestId('nav-home')).toBeVisible(); // the app is still rendered, it did not crash
  });

  test('error recovery: retry after error', async ({ page }) => {
    let callCount = 0;

    // First call returns 500, second call returns success.
    await page.route('**/api/products*', (route) => {
      callCount++;

      if (callCount === 1) {
        // First attempt: server error
        return route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Server error' }),
        });
      } else {
        // Retry succeeds
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            products: [{ id: '1', name: 'Tool', price: 10.00 }],
          }),
        });
      }
    });

    await page.goto('/');

    // If the app has retry logic, it will recover.
    // This tests the recovery path.
  });
});
