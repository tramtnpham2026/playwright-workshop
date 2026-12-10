// Assignment 3 — Mocking with page.route().
// Before you mock anything: open the app, DevTools → Network, and look at the REAL request
// and response. Your mock must have the same shape, otherwise the UI will not render it.
// The API lives on API_URL (a different host/port than the web app), so build your patterns
// from that — e.g. `${API_URL}/products?**` or a regular expression.
// Register every route BEFORE page.goto().
import { test, expect } from '@playwright/test';
import { API_URL } from '../support/env';

// ---------------------------------------------------------------------------
// Task 1 — Mock a successful response with your own data.
// Intercept the product list request and return exactly 2 products with names you choose
// (copy the shape of one real product from the Network tab).
// Assert: exactly 2 cards are shown, with YOUR names and prices.
// Also assert the route was really hit (count the calls) — otherwise your test may be passing
// against the real server.
// ---------------------------------------------------------------------------
test.fixme('home page shows the mocked products', async ({ page }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 2 — Empty state.
// Return an empty list. Find out what the UI shows for "no products"
// and assert that message. No products and no crash is the whole point.
// ---------------------------------------------------------------------------
test.fixme('home page shows an empty state when there are no products', async ({ page }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 3 — Server errors.
// Parametrise ONE test over the statuses 500 and 503 (a `for` loop around test(), as in
// 07-worker-and-auto.spec.ts). For each status:
//   - fulfill the product request with that status and a JSON body,
//   - assert what the user actually sees (error text, empty grid, ...).
// Then add a separate test that uses route.abort('failed') (network down) and assert the UI.
// If the UI shows NOTHING helpful, that is a finding: write it in a comment as `// FINDING:`.
// ---------------------------------------------------------------------------
test.fixme('UI survives server errors', async ({ page }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 4 — Slow response.
// Delay the product response by 2 seconds (no hard wait in the TEST — the delay lives inside
// the route handler, and that is the only place it is allowed).
// Assert: the loading state is visible first (if the app has one), then the products appear.
// Hint: use expect(...).toBeVisible() — its auto-wait covers the delay.
// ---------------------------------------------------------------------------
test.fixme('products appear after a slow response', async ({ page }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 5 — Modify a REAL response (route.fetch + fulfill).
// Do not invent the data: call route.fetch() to get the real response, change one thing
// (e.g. set the first product's name to 'MOCKED HAMMER'), then route.fulfill({ response, json }).
// Assert the first card shows the changed name AND the rest of the page still shows real data.
// ---------------------------------------------------------------------------
test.fixme('edit one field of the real response', async ({ page }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 6 — Inspect the request, not just the response.
// Search for "hammer" in the UI. Use page.waitForRequest (or a route) to assert the request
// that the app sends contains the query `q=hammer`. Mock vs real: you may let it continue
// with route.continue().
// ---------------------------------------------------------------------------
test.fixme('search sends the right query to the API', async ({ page }) => {
  // TODO
});

// ---------------------------------------------------------------------------
// Task 7 — Questions (answer in comments, 1–3 lines each)
//
// Q1. A mocked test is green. What has it NOT proven about the product?
// A1:
//
// Q2. When is a test with the real server better than a mocked one? Give 2 examples.
// A2:
//
// Q3. Your mock returns the shape from last month and the backend added a required field.
//     How would a HAR file or a contract/API test help here?
// A3:
//
// Q4. What is the difference between route.fulfill, route.continue, route.abort and route.fetch?
// A4:
// ---------------------------------------------------------------------------
void API_URL;
void expect;
