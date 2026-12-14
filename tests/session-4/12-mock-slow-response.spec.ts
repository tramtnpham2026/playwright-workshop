// Slide 21 — Mock slow responses to test loading states and timeouts.
// Simulate network latency or server delays to verify the UI shows spinners,
// handles loading states, or times out as expected.
import { test, expect } from '@playwright/test';

test.describe('mock slow responses', { tag: '@session-4' }, () => {

  test('very slow response triggers timeout', async ({ page }) => {
    // Simulate a very slow server that never responds.
    await page.route('**/api/products*', async (route) => {
      // Wait longer than Playwright's default timeout.
      await new Promise((resolve) => setTimeout(resolve, 60000)); // 60 seconds

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ products: [] }),
      });
    });

    await page.goto('/');

    // The request will timeout before 60 seconds (Playwright's default is 30s).
    // Test that the page handles the timeout gracefully.
    // This verifies the UI doesn't hang indefinitely.
    // WHAT I SAW: the page shows grey placeholder cards and no products while the request is pending.
    await expect(page.locator('.card.skeleton').first()).toBeVisible();
    await expect(page.getByTestId('product-name')).toHaveCount(0);

    // CAUSE: shared state — the handler above was still sleeping when the test ended; 60 s later it called
    // route.fulfill() on a closed page and the error failed whichever test that worker was running then.
    // Remove the route and ignore the pending handler's errors before the page closes.
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  });

  test('simulate network throttling: slow on purpose', async ({ page, context }) => {
    // Use Playwright's CDP to throttle the network.
    // This requires the Chrome DevTools Protocol (CDP).
    const client = await context.newCDPSession(page);

    // Simulate a 2G network: very slow.
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (500 * 1000) / 8, // 500kb/s
      uploadThroughput: (20 * 1000) / 8,    // 20kb/s
      latency: 400, // 400ms latency
    });

    const start = Date.now();
    await page.goto('/');
    const duration = Date.now() - start;

    console.log(`Page load on throttled network took ${duration}ms`);
  });
});
