// Seed for the Playwright test agents (planner_setup_page / generator_setup_page), project
// toolshop-seed: the agents start from the same fixtures as the specs.
import { test } from './fixtures/toolshop.fixture';

test.describe('Toolshop seed', () => {
  test('seed', async ({ page }) => {
    // The agents navigate from here; the page starts blank, like a new visitor.
    void page;
  });
});
