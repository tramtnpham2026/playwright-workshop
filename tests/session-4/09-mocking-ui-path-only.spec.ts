// Slide 18 — Mocking: tests the UI path only.
// When you mock a response, the browser never makes the actual request.
// This lets you test the UI's handling of different scenarios without depending on the real server.
import { test, expect } from '@playwright/test';

test.describe('mocking the UI path only', { tag: '@session-4' }, () => {
  test('intercept API and mock successful product search', async ({ page }) => {
    // Before navigating, tell Playwright to intercept requests matching a pattern
    // and respond with a mocked payload instead.
    await page.route('**/api/products*', (route) => {
      return route.abort('blockedbyclient');
    });

    // Now navigate. The page will load, but API calls to fetch products will be blocked.
    // This tests how the UI handles no data, timeouts, or errors.
    await page.goto('/');

    // The page loads but products won't appear because the API was blocked.
    // This demonstrates the UI path: what the page does when API fails.
    await expect(page.getByTestId('product-01M7PV27757X7R8SFJF3T3WXGW')).not.toBeVisible();
  });

  test('mock a successful API response with custom data', async ({ page }) => {
    // Intercept the API request and respond with mock data.
    await page.route('**/api/products', (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          current_page: 1,
          data: [
            {
              id: 'mock-product-2',
              name: 'Mock Product',
              price: 99.99,
              in_stock: true,
              is_location_offer: false,
              is_rental: false,
              product_image: { id: 'x', file_name: 'mock.jpg', title: 'Mock', by_name: '', by_url: '', source_name: '', source_url: '' },
              category: { id: 'c', name: 'Hand Tools', slug: 'hand-tools' },
              brand: { id: 'b', name: 'Mock Brand' },
            },
          ],
          from: 1,
          to: 1,
          per_page: 9,
          last_page: 1,
          total: 1,
        }),
      });
    });

    await page.goto('/');

    // With the mock response, the page shows our custom data, not real products.
    // Test verifies the UI renders mocked data correctly.
    await expect(page.getByText('Mock Product')).toBeVisible();
  });

  test('UI error handling with mocked error response', async ({ page }) => {
    // Mock an error response (500 Server Error).
    await page.route('**/api/products*', (route) => {
      return route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server error' }),
      });
    });

    await page.goto('/');

    // The UI should handle the error gracefully (show error message, empty state, etc.)
    // This tests only the UI's error handling, not the server's recovery.
    // Check for error message or empty state element.
    // WHAT I SAW: no error message — the grey placeholder cards stay and no product is shown.
    await expect(page.locator('.card.skeleton').first()).toBeVisible();
    await expect(page.getByTestId('product-name')).toHaveCount(0);
  });

  test('mock without route matching - intercept all requests', async ({ page }) => {
    // Record all requests (without blocking or responding yet).
    const requests: string[] = [];

    page.on('request', (request) => {
      requests.push(request.url());
    });

    await page.goto('/');

    // After navigation, see which endpoints were called.
    console.log('Requests made:', requests);

    // This demonstrates the network path: what your app requests.
    expect(requests.length).toBeGreaterThan(0);
  });
});
