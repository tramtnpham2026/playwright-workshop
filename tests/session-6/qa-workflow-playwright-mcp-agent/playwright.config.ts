// Loads .env first: the products' projects read the environment when they are imported.
import './shared/config/load-env';
import { defineConfig, devices } from '@playwright/test';
import { PRODUCTS } from './products';

/**
 * This file only combines the products' projects (products/<product>/projects.ts) with the
 * framework's own: `foundation` (app-free browser smoke) and `unit` (layout rules, tag check, pure helpers).
 * See specs/FRAMEWORK-GUIDE.md and https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects. baseURL, testIdAttribute and the device are per product. */
  use: {
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'foundation', testDir: './shared/foundation', use: { ...devices['Desktop Chrome'] } },
    { name: 'unit', testDir: '.', testMatch: ['scripts/unit/**/*.spec.ts', 'products/*/unit/**/*.spec.ts'] },
    ...PRODUCTS.flatMap((product) => product.projects),
  ],
});
