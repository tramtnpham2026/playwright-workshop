# Assignment 1 — Fixtures (theory)

Answer in your own words, under each question. Short answers are fine (2–5 lines). Code snippets are welcome.
You may run the demo files in `tests/demo-session-4/` to check your thinking, but write the prediction **before** you run.

---

## Q1. What is a fixture?

Explain in one paragraph what a fixture is and name **three** built-in fixtures. Why does a test "ask" for a fixture by writing its name in the parameter list?

**Answer:**
A fixture is a named piece of setup that Playwright prepares for a test and tears down after it. One function holds
the setup, hands the value to the test with `use()`, and holds the cleanup after `use()`. Built-in fixtures:
`page`, `context`, `browser`, `request` (also `browserName`, `baseURL`). A test asks for a fixture by naming it in
the destructured parameter list (`async ({ page, request }) => …`). Playwright reads that list and sets up only those
fixtures, plus whatever they depend on. A fixture nobody asks for never runs, and each test gets its own fresh copy.

---

## Q2. Fixture vs `beforeEach` / `afterEach`

Give **three** concrete differences. Then say: in which situation would you still choose a hook?

**Answer:**
1. **On demand:** a fixture runs only for the tests that ask for it. `beforeEach` runs for every test in the block,
   even the ones that don't need it.
2. **Setup and cleanup together:** both live in one function, around `use()`, and the cleanup runs even when the
   test fails. With hooks the cleanup is a separate `afterEach`, and it is easy to forget or let drift out of sync.
3. **Shared values:** a fixture passes its value as a typed parameter, can depend on other fixtures, and can be
   reused across files by importing `test`. A hook has to share data through `let` variables in the describe block,
   which only works in that one file.
   (Also: fixtures can be worker-scoped or `auto`.)

I would still choose a hook for a small step that every test in one file really needs and that has nothing to hand
back or clean up, e.g. `beforeEach(() => page.goto('/'))`, or `test.slow()` for a whole describe block.

---

## Q3. Predict the output

```ts
const test = base.extend<{ a: string; b: string }>({
  a: async ({}, use) => {
    console.log('a: setup');
    await use('A');
    console.log('a: teardown');
  },
  b: async ({ a }, use) => {
    console.log('b: setup');
    await use(a + 'B');
    console.log('b: teardown');
  },
});

test('one', async ({ b }) => { console.log('test one'); });
test('two', async ({ page }) => { console.log('test two'); });
```

Write the exact console output for **both** tests, in order.

**Answer:**
Test `one` asks for `b`, and `b` depends on `a`, so `a` is set up first and torn down last:

```
a: setup
b: setup
test one
b: teardown
a: teardown
```

Test `two` asks only for `page`, so neither `a` nor `b` runs:

```
test two
```

---

## Q4. Scopes

1. What is the difference between a **test-scoped** and a **worker-scoped** fixture? When is each one created and destroyed?
2. Why can a worker fixture use `playwright` but not `page`?
3. You have 10 tests and run with 2 workers. How many times does a worker-scoped fixture run its setup (roughly)? Why "roughly"?

**Answer:**
1. **Test-scoped** (the default): created just before each test that uses it and destroyed right after that test.
   Every test gets its own copy. **Worker-scoped**: created the first time a test in that worker process needs it,
   shared by every later test in the same worker, and destroyed when the worker shuts down.
2. A worker fixture lives longer than any single test, so it can only depend on things that live at least as long:
   other worker fixtures such as `playwright` or `browser`. `page` (like `context` and `request`) is test-scoped:
   it is created and closed for each test. A worker fixture holding on to it would outlive it.
3. About **2**, once per worker. "Roughly" because:
   - when a test fails, Playwright throws that worker away and starts a new one, which sets the fixture up again;
   - if fewer workers actually get tests, it runs fewer times;
   - if no test in a worker asks for the fixture, it never runs there.

---

## Q5. `auto: true`

1. What does `auto: true` do?
2. Give one good use and one bad use of an automatic fixture.
3. In `scope-fixtures.ts`, why was `noPageErrors` kept in its own file instead of `api-fixtures.ts`?

**Answer:**
1. It makes the fixture run for every test that uses this `test`, even when no test asks for it by name.
2. **Good use:** something cross-cutting that every test should get without remembering it, and that is cheap.
   For example, failing a test on uncaught page errors, or attaching console logs to the report on failure.
   **Bad use:** heavy or specific setup, such as logging in, creating test data or opening a page. Every test would
   pay for it, even the ones that don't need it, and the setup would be hidden from the reader.
3. `noPageErrors` depends on `page`, so with `auto: true` every test that imports that `test` would start a browser,
   pure API tests included. If it were in `api-fixtures.ts`, fast API-only tests (`adminApi`, `newBrand`) would
   suddenly open a browser too. Keeping it separate lets each test choose.

---

## Q6. Find the bug

```ts
// my-fixtures.ts
export const test = base.extend<{ adminApi: APIRequestContext }>({
  adminApi: async ({ playwright }, use) => {
    const api = await playwright.request.newContext({ baseURL: API_URL });
    await api.post('/users/login', { data: ADMIN });
    await use(api);
  },
});

// brands.spec.ts
import { test, expect } from '@playwright/test';

test('list brands', async ({ adminApi }) => {
  const res = await adminApi.get('/brands');
  expect(res.ok()).toBeTruthy();
});
```

1. This test fails. Why? (Hint: what is the error message?)
2. There is a second, quieter problem inside the fixture itself. What is it, and what could it cause over a long test run?
3. Write the corrected fixture.

**Answer:**
1. `brands.spec.ts` imports `test` from `@playwright/test`, not from `my-fixtures.ts`, so the plain `test` has never
   heard of `adminApi`. Playwright stops with an error like `Test has unknown parameter "adminApi"` (in TypeScript
   it is already a type error). Fix: `import { test, expect } from './my-fixtures';`.
2. The fixture never calls `api.dispose()` after `use()`. Every test creates a new request context and leaves it
   open, so over a long run the contexts, sockets and memory pile up, and the run can slow down or run out of
   resources.
   A second quiet problem: the login response is ignored. The fixture doesn't check that the login worked, and it
   never sends the token, because Toolshop uses a `Bearer` header, not a cookie. So `adminApi` is not really logged
   in as admin: admin-only calls get a 401, and a failed login shows up later as a confusing error.
3. The corrected fixture:

```ts
import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { ADMIN, API_URL } from './support/env';

export const test = base.extend<{ adminApi: APIRequestContext }>({
  adminApi: async ({ playwright }, use) => {
    // 1. log in and check that it worked
    const login = await playwright.request.newContext({ baseURL: API_URL });
    const res = await login.post('/users/login', { data: ADMIN });
    await expect(res).toBeOK();
    const { access_token } = await res.json();
    await login.dispose();

    // 2. a client that sends the token with every request
    const api = await playwright.request.newContext({
      baseURL: API_URL,
      extraHTTPHeaders: { Authorization: `Bearer ${access_token}` },
    });
    await use(api);
    await api.dispose(); // cleanup
  },
});
export { expect } from '@playwright/test';

// brands.spec.ts
// import { test, expect } from './my-fixtures';
```

---

## Q7. Layering and teardown order

`newBrand` depends on `adminApi`, which depends on `request`. A test asks only for `newBrand`.

1. In which order are the three set up, and in which order are they torn down?
2. If the test **fails**, does `newBrand`'s cleanup still run? Why does that matter for a shared server?
3. Why does `newBrand` use `Date.now()` and `workerIndex` in the name?

**Answer:**
1. Setup goes from the dependencies up: `request` → `adminApi` → `newBrand`. Teardown is the reverse:
   `newBrand` → `adminApi` → `request`. A fixture is always torn down before the fixtures it uses, so `newBrand` can
   still use `adminApi` to delete the brand.
2. Yes. The code after `use()` runs whether the test passed or failed. (Only a failure inside the fixture's own
   setup skips it.) That matters on a shared server: the whole cohort uses the same Toolshop, so brands left behind
   by failed runs would pile up. They would clutter lists, break tests that count or search brands, and make other
   people's results depend on our failures.
3. To make the name unique. `Date.now()` separates runs over time (and retries), and `workerIndex` separates
   parallel workers that create a brand in the same millisecond. Without it, two workers or two trainees could try to
   create the same name or slug, get a "slug already exists" error, or delete each other's brand.

---

## Code task — write one fixture

Create `tests/demo-session-4/home-work/my-fixtures.ts` with a fixture called `cartPage` (or another page object of your choice) **or** `newProduct`-style test data fixture. It must:

- extend the `test` from `../fixtures` (not from `@playwright/test`),
- have setup **and** cleanup (or a clear reason why no cleanup is needed),
- be used by at least one test in `01-fixtures-task.spec.ts`.

Write 2–3 sentences below on why this belongs in a fixture and not in a `beforeEach`.

**Answer:**
I wrote `newCustomer` in `tests/session-4/home-work/my-fixtures.ts`. The course repo uses `session-4`, not
`demo-session-4`. It extends `test` from `../fixtures`, registers a brand-new customer through the API before the
test, and after the test logs in as admin and deletes the account (expecting 204). It is used by both tests in
`01-fixtures-task.spec.ts`, together with the `loginPage` fixture.

It belongs in a fixture and not a `beforeEach` for three reasons:
- **Only on demand:** only tests that ask for `newCustomer` pay for an API call and an account; other tests in the
  file do not.
- **Cleanup in the same place:** the cleanup sits next to the setup and runs even if the test fails, so no account
  is left on the shared server and there is no separate `afterEach` to forget.
- **Reusable:** the account is handed to the test as a typed value. Any file can reuse it by importing `test`,
  instead of sharing a `let customer` variable inside one describe block.
