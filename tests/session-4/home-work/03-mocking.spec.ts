// Assignment 3 — Mocking with page.route().
// Before you mock anything: open the app, DevTools → Network, and look at the REAL request
// and response. Your mock must have the same shape, otherwise the UI will not render it.
// Register every route BEFORE page.goto().
//
// WHAT I SAW in the Network tab (different from the hint in the starter file):
// - The web app does NOT call API_URL (:8091). It calls the API through its own host: http://…:4200/api/…
// - The product list is `QUERY /api/products` (HTTP method QUERY) with the filters in a JSON body,
//   e.g. {"page":"1","between":"price,1,100","is_rental":"false"}, not GET /products?page=1.
// - Search is `QUERY /api/products/search` with {"q":"hammer"} in the body, not `?q=hammer` in the URL.
// So the patterns below match the path /api/products on any host and any method.
import { test, expect, type Page, type Route } from '@playwright/test';

// The product list only — not /api/products/search or /api/products/{id}.
const PRODUCT_LIST = /\/api\/products$/;
const PRODUCT_SEARCH = /\/api\/products\/search$/;

// One product in the same shape as the real API (copied from the Network tab, description left out).
function product(id: string, name: string, price: number) {
  return {
    id,
    name,
    price,
    is_location_offer: false,
    is_rental: false,
    co2_rating: 'B',
    in_stock: true,
    is_eco_friendly: false,
    product_image: {
      id: `img-${id}`,
      by_name: 'Helinton Fantin',
      by_url: 'https://unsplash.com/@fantin',
      source_name: 'Unsplash',
      source_url: 'https://unsplash.com/photos/W8BNwvOvW4M',
      file_name: 'pliers01.avif',
      title: name,
    },
    category: { id: 'cat-mock', name: 'Pliers', slug: 'pliers' },
    brand: { id: 'brand-mock', name: 'ForgeFlex Tools' },
  };
}

// The paginated envelope around the products, as the real API returns it.
function productPage(data: ReturnType<typeof product>[]) {
  return {
    current_page: 1,
    data,
    from: data.length ? 1 : null,
    last_page: 1,
    per_page: 9,
    to: data.length ? data.length : null,
    total: data.length,
  };
}

function productCards(page: Page) {
  return page.locator('a.card').filter({ has: page.getByTestId('product-name') });
}

// ---------------------------------------------------------------------------
// Task 1 — Mock a successful response with your own data.
// Intercept the product list request and return exactly 2 products with names you choose
// (copy the shape of one real product from the Network tab).
// Assert: exactly 2 cards are shown, with YOUR names and prices.
// Also assert the route was really hit (count the calls) — otherwise your test may be passing
// against the real server.
// ---------------------------------------------------------------------------
test('home page shows the mocked products', async ({ page }) => {
  let calls = 0;
  await page.route(PRODUCT_LIST, async (route) => {
    calls++;
    await route.fulfill({
      json: productPage([product('mock-1', 'Mocked Wrench', 1.23), product('mock-2', 'Mocked Saw', 45.67)]),
    });
  });

  await page.goto('/');

  await expect(productCards(page)).toHaveCount(2);
  await expect(page.getByTestId('product-name')).toHaveText(['Mocked Wrench', 'Mocked Saw']);
  await expect(page.getByTestId('product-price')).toHaveText(['$1.23', '$45.67']);
  expect(calls, 'the product list request went through the mock').toBe(1);
});

// ---------------------------------------------------------------------------
// Task 2 — Empty state.
// Return an empty list. Find out what the UI shows for "no products"
// and assert that message. No products and no crash is the whole point.
// ---------------------------------------------------------------------------
test('home page shows an empty state when there are no products', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.route(PRODUCT_LIST, (route) => route.fulfill({ json: productPage([]) }));

  await page.goto('/');

  await expect(page.getByTestId('no-results')).toHaveText('There are no products found.');
  await expect(page.getByTestId('product-name')).toHaveCount(0);
  await expect(page.locator('.card.skeleton')).toHaveCount(0); // the loading state is gone
  expect(pageErrors, 'no JavaScript errors on the page').toEqual([]);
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
// FINDING: on a 500, a 503 or a network failure the home page shows NO error message. The grid keeps
// showing the grey loading placeholders (skeleton cards) for ever, so the user cannot tell whether the
// products are still loading or will never come. Expected: an error text such as "Products could not be
// loaded, please try again". The tests below assert what the app does today (placeholders, no products,
// no "no products" text, no crash) so they will fail, as they should, when the behaviour changes.
for (const status of [500, 503]) {
  test(`UI survives server errors (${status})`, async ({ page }) => {
    let calls = 0;
    await page.route(PRODUCT_LIST, async (route) => {
      calls++;
      await route.fulfill({ status, json: { message: status === 500 ? 'Server Error' : 'Service Unavailable' } });
    });

    await page.goto('/');

    await expect.poll(() => calls, { message: 'the product request went through the mock' }).toBe(1);
    await expect(page.locator('.card.skeleton').first()).toBeVisible();
    await expect(page.getByTestId('product-name')).toHaveCount(0);
    await expect(page.getByTestId('no-results')).toBeHidden();
    await expect(page.getByTestId('search-query')).toBeEditable(); // the rest of the page still works
  });
}

test('UI survives the network being down', async ({ page }) => {
  let calls = 0;
  await page.route(PRODUCT_LIST, async (route) => {
    calls++;
    await route.abort('failed');
  });

  await page.goto('/');

  await expect.poll(() => calls, { message: 'the product request went through the mock' }).toBe(1);
  await expect(page.locator('.card.skeleton').first()).toBeVisible();
  await expect(page.getByTestId('product-name')).toHaveCount(0);
  await expect(page.getByTestId('no-results')).toBeHidden();
  await expect(page.getByTestId('search-query')).toBeEditable();
});

// ---------------------------------------------------------------------------
// Task 4 — Slow response.
// Delay the product response by 2 seconds (no hard wait in the TEST — the delay lives inside
// the route handler, and that is the only place it is allowed).
// Assert: the loading state is visible first (if the app has one), then the products appear.
// Hint: use expect(...).toBeVisible() — its auto-wait covers the delay.
// ---------------------------------------------------------------------------
test('products appear after a slow response', async ({ page }) => {
  await page.route(PRODUCT_LIST, async (route: Route) => {
    await new Promise((resolve) => setTimeout(resolve, 2_000)); // the only allowed delay: inside the handler
    await route.continue();
  });

  await page.goto('/');

  // Loading state: grey placeholder cards while the request is pending.
  await expect(page.locator('.card.skeleton').first()).toBeVisible();
  await expect(page.getByTestId('product-name')).toHaveCount(0);

  // Then the real products replace the placeholders.
  await expect(page.getByTestId('product-name')).toHaveCount(9);
  await expect(page.locator('.card.skeleton')).toHaveCount(0);
});

// ---------------------------------------------------------------------------
// Task 5 — Modify a REAL response (route.fetch + fulfill).
// Do not invent the data: call route.fetch() to get the real response, change one thing
// (e.g. set the first product's name to 'MOCKED HAMMER'), then route.fulfill({ response, json }).
// Assert the first card shows the changed name AND the rest of the page still shows real data.
// ---------------------------------------------------------------------------
test('edit one field of the real response', async ({ page }) => {
  let realNames: string[] = [];
  await page.route(PRODUCT_LIST, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    realNames = json.data.map((p: { name: string }) => p.name);
    json.data[0].name = 'MOCKED HAMMER';
    await route.fulfill({ response, json });
  });

  await page.goto('/');

  const names = page.getByTestId('product-name');
  await expect(names.first()).toHaveText('MOCKED HAMMER');
  // Everything else is the real data the server sent.
  expect(realNames.length).toBeGreaterThan(1);
  await expect(names).toHaveText(['MOCKED HAMMER', ...realNames.slice(1)]);
  await expect(page.getByTestId('product-name').filter({ hasText: realNames[0] })).toHaveCount(0);
});

// ---------------------------------------------------------------------------
// Task 6 — Inspect the request, not just the response.
// Search for "hammer" in the UI. Use page.waitForRequest (or a route) to assert the request
// that the app sends contains the query `q=hammer`. Mock vs real: you may let it continue
// with route.continue().
// ---------------------------------------------------------------------------
// DIFFERENT FROM THE TASK: the app does not put `q=hammer` in the URL. It sends QUERY /api/products/search
// with the body {"q":"hammer"}, so the test checks the method and the JSON body.
test('search sends the right query to the API', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('product-name').first()).toBeVisible();

  const searchRequest = page.waitForRequest(PRODUCT_SEARCH);
  await page.getByTestId('search-query').fill('hammer');
  await page.getByTestId('search-submit').click();
  const request = await searchRequest;

  expect(request.method()).toBe('QUERY');
  expect(request.postDataJSON()).toEqual(expect.objectContaining({ q: 'hammer' }));
  // and the real answer is shown
  await expect(page.getByTestId('search-caption')).toContainText('hammer');
  await expect(page.getByTestId('product-name').first()).toContainText(/hammer/i);
});

// ---------------------------------------------------------------------------
// Task 7 — Questions (answer in comments, 1–3 lines each)
//
// Q1. A mocked test is green. What has it NOT proven about the product?
// A1: Nothing about the backend: not that the API returns this shape or these values, that the filters,
//     search or prices are right, or that the real request succeeds. It only proves the UI renders the data we made up.
//
// Q2. When is a test with the real server better than a mocked one? Give 2 examples.
// A2: (1) End-to-end flows where the result depends on the server, e.g. add to cart and check the total, or
//     checkout creates an invoice. (2) Checking the contract itself: sorting, filtering and search results,
//     or auth (a customer really gets refused by the API), where a mock would just echo our assumption.
//
// Q3. Your mock returns the shape from last month and the backend added a required field.
//     How would a HAR file or a contract/API test help here?
// A3: A HAR is recorded from the real server, so re-recording it brings in the new field without hand-editing.
//     A contract/API test runs against the real API and fails as soon as the response shape changes,
//     telling us the mocks are out of date before the mocked UI tests give a false green.
//
// Q4. What is the difference between route.fulfill, route.continue, route.abort and route.fetch?
// A4: fulfill — answer the request ourselves; it never reaches the server. continue — send it on to the server
//     (optionally with a changed URL, headers or body). abort — fail it like a network error. fetch — send it to
//     the server and give us the response, so we can change it and then fulfill with it.
// ---------------------------------------------------------------------------
