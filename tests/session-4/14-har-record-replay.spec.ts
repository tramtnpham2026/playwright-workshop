// Slide 23 — Record and replay with HAR (HTTP Archive).
// HAR is a standard format for recording HTTP exchanges.
// Playwright can record real API calls to a HAR file, then replay them without the server.
// This combines the benefits of real tests (actual data) with mocking (no server dependency).
import { test, expect } from '@playwright/test';

test.describe('HAR: record and replay', { tag: '@session-4' }, () => {
  test('record real API calls to HAR file', async ({ page }, testInfo) => {
    // Record all network activity to a HAR file.
    // This captures real requests and responses from the actual server.

    // Start recording HTTP activity.
    // CAUSE: shared state — this test re-wrote hars/product-search.har while the replay test (another worker)
    // was reading it, so the replay failed in a full run. It now records into its own output folder; to refresh
    // the committed HAR, copy the recorded file over hars/product-search.har.
    await page.routeFromHAR(testInfo.outputPath('product-search.har'), {
      url: '**/api/**',
      update: true, // Update (re-record) the HAR file on this run.
    });

    // Navigate and interact normally.
    // The browser makes real API calls, and Playwright records them to the HAR.
    await page.goto('/');
    const names = page.getByTestId('product-name');
    await expect(names.first()).toBeVisible(); // the home list is in before we search

    // Search for products - this API call is recorded.
    await page.getByPlaceholder(/search/i).fill('hammer');
    await page.keyboard.press('Enter');

    // Wait for results.
    // CAUSE: wrong expected result — the old check waited for Combination Pliers (product-01M7PV…), a card from
    // the HOME list, not a search result; it passed only when the search had not finished yet. Check the hammers.
    await expect(page.getByText('Searched for: hammer')).toBeVisible();
    await expect(names.first()).toContainText(/hammer/i);
    await expect(names.filter({ hasNotText: /hammer/i })).toHaveCount(0);

    // The HAR file now contains the real request and response.
    // On the next run, we can replay from this HAR without calling the server.
  });

  test('replay API calls from recorded HAR file', async ({ page }) => {
    // Load and replay API calls from a previously recorded HAR file.
    // The page makes the same requests, but Playwright intercepts them
    // and responds with recorded data instead of calling the real server.

    await page.routeFromHAR('./tests/session-4/hars/product-search.har', {
      url: '**/api/**',
      update: false, // Replay from the existing HAR, don't update it.
    });

    // Navigate normally.
    // The app makes API calls, but they're intercepted and answered from the HAR.
    await page.goto('/');
    const names = page.getByTestId('product-name');
    await expect(names.first()).toBeVisible();

    // Search for products.
    await page.getByPlaceholder(/search/i).fill('hammer');
    await page.keyboard.press('Enter');

    // Results appear from the recorded HAR file, not the real server.
    // This is fast and doesn't depend on server availability.
    await expect(page.getByText('Searched for: hammer')).toBeVisible();
    await expect(names.first()).toContainText(/hammer/i);
    await expect(names.filter({ hasNotText: /hammer/i })).toHaveCount(0);
  });

  test('HAR fallback: replay if available, otherwise live', async ({ page }) => {
    // This pattern tries to use HAR first, falls back to real server if HAR doesn't exist.
    // However, Playwright's routeFromHAR throws if the file doesn't exist.
    // A more practical approach: always use a specific HAR, and re-record when needed.

    try {
      await page.routeFromHAR('./tests/session-4/hars/fallback.har', {
        url: '**/api/**',
        update: false,
      });
    } catch (e) {
      console.log('HAR file not found, using live server');
      // HAR doesn't exist, so live requests will be made.
    }

    await page.goto('/');

    // The page loads with either HAR data or live server data.
  });
});
