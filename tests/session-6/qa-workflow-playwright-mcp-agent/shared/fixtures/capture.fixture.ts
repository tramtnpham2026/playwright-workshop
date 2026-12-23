// Attaches a full-page screenshot when a test did not end as expected (no afterEach hooks needed).
import { test as base } from '@playwright/test';

export const test = base.extend<{ finalStateOnFailure: void }>({
  finalStateOnFailure: [
    async ({ page }, use, testInfo) => {
      await use();
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('final-state', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
      }
    },
    { auto: true },
  ],
});
