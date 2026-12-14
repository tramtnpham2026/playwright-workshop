// Slide 19 — Intercept a request and respond with mock data.
// Use page.route() to intercept requests and return custom responses.
// This decouples your tests from real backend servers.
import { test, expect } from '@playwright/test';

// Build a fake JWT with the same claims the real Toolshop token carries (sub, role, exp).
// The app decodes the token, so a plain string like 'mock-jwt-token' is not enough.
const fakeJwt = (sub: string, role: string) => {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ typ: 'JWT', alg: 'HS256' })}.${b64({ sub, role, iat: now, nbf: now, exp: now + 3600 })}.mock-signature`;
};

// Build a product matching the real Toolshop API shape (the UI reads these fields).
const mockProduct = (id: string, name: string, price: number) => ({
  id,
  name,
  description: `A mock ${name}`,
  price,
  is_location_offer: false,
  is_rental: false,
  co2_rating: 'A',
  in_stock: true,
  is_eco_friendly: true,
  product_image: {
    id: `img-${id}`,
    by_name: 'Mock',
    by_url: 'https://example.com',
    source_name: 'Mock',
    source_url: 'https://example.com',
    file_name: 'pliers01.avif',
    title: name,
  },
  category: { id: 'cat-1', name: 'Pliers', slug: 'pliers' },
  brand: { id: 'brand-1', name: 'Mock Brand' },
});

test.describe('intercept requests and mock responses', { tag: '@session-4' }, () => {

  test('intercept and mock product listing API', async ({ page }) => {
    // Intercept GET requests to fetch products
    await page.route('**/api/products*', (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [
            mockProduct('1', 'Mock Hammer', 15.99),
            mockProduct('2', 'Mock Screwdriver', 8.99),
          ],
          total: 2,
          current_page: 1,
          last_page: 1,
          per_page: 9,
        }),
      });
    });

    await page.goto('/');

    // With the mocked API response, our two mock products appear.
    await expect(page.getByText('Mock Hammer')).toBeVisible();
    await expect(page.getByText('Mock Screwdriver')).toBeVisible();

    // We can also verify the UI renders the price correctly.
    await expect(page.getByText('$15.99')).toBeVisible();
  });
});
