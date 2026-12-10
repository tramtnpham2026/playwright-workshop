# Assignment 1 — Fixtures (theory)

Answer in your own words, under each question. Short answers are fine (2–5 lines). Code snippets are welcome.
You may run the demo files in `tests/demo-session-4/` to check your thinking, but write the prediction **before** you run.

---

## Q1. What is a fixture?

Explain in one paragraph what a fixture is and name **three** built-in fixtures. Why does a test "ask" for a fixture by writing its name in the parameter list?

**Answer:**

---

## Q2. Fixture vs `beforeEach` / `afterEach`

Give **three** concrete differences. Then say: in which situation would you still choose a hook?

**Answer:**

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

---

## Q4. Scopes

1. What is the difference between a **test-scoped** and a **worker-scoped** fixture? When is each one created and destroyed?
2. Why can a worker fixture use `playwright` but not `page`?
3. You have 10 tests and run with 2 workers. How many times does a worker-scoped fixture run its setup (roughly)? Why "roughly"?

**Answer:**

---

## Q5. `auto: true`

1. What does `auto: true` do?
2. Give one good use and one bad use of an automatic fixture.
3. In `scope-fixtures.ts`, why was `noPageErrors` kept in its own file instead of `api-fixtures.ts`?

**Answer:**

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

---

## Q7. Layering and teardown order

`newBrand` depends on `adminApi`, which depends on `request`. A test asks only for `newBrand`.

1. In which order are the three set up, and in which order are they torn down?
2. If the test **fails**, does `newBrand`'s cleanup still run? Why does that matter for a shared server?
3. Why does `newBrand` use `Date.now()` and `workerIndex` in the name?

**Answer:**

---

## Code task — write one fixture

Create `tests/demo-session-4/home-work/my-fixtures.ts` with a fixture called `cartPage` (or another page object of your choice) **or** `newProduct`-style test data fixture. It must:

- extend the `test` from `../fixtures` (not from `@playwright/test`),
- have setup **and** cleanup (or a clear reason why no cleanup is needed),
- be used by at least one test in `01-fixtures-task.spec.ts`.

Write 2–3 sentences below on why this belongs in a fixture and not in a `beforeEach`.

**Answer:**
