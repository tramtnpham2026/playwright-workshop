import { test, expect } from '@playwright/test';

// Session 3 homework — Parts B–D. Test cases and rules are in homework/session-3/README.md.
// Change test.fixme to test, then write the steps. Check each expected result right after its step.
// Use page objects from pages/ — no locators in this file.

test.describe('Session 3 homework · new customer', () => {
  test.fixme('HW3-01 a new customer can register and log in', async ({ page }) => {
    // TODO
  });
});

test.describe('Session 3 homework · favourites', () => {
  // TODO: beforeEach — create a brand-new account and log in with it

  test.fixme('HW3-02 favourites lists exactly what you added', async ({ page }) => {
    // TODO
  });

  test.fixme('HW3-03 removing favourites, down to an empty list', async ({ page }) => {
    // TODO
  });

  test.fixme('HW3-04 the same product cannot be added twice', async ({ page }) => {
    // TODO
  });
});

// Part D — TODO: one loop over ./data/languages.json that checks the menu in each language.
