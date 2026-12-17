# Test review checklist

Use this when you review someone else's tests (peer review from Session 3) — and your own before you submit.
It grows every session. By Session 6 it is your tool for reviewing AI-generated tests.

How to comment: be specific, point to the line, and suggest the fix. One thing to keep, one thing to improve.

## Session 1 — Tests and locators

- [ ] Each test name describes a **behavior** ("customer can log in"), not a step or a number ("test 1")
- [ ] Every action and assertion has `await`
- [ ] Locators follow the priority: `getByRole` → `getByLabel` → `getByPlaceholder` / `getByText` → `getByTestId` → CSS/XPath only as a last resort, with a comment saying why
- [ ] No locators based on layout or styling (`nth-child`, `.btn-primary`, long CSS paths, absolute XPath)
- [ ] `first()` / `nth()` are used only when order really matters — not to hide a vague locator
- [ ] Each test ends with at least one `expect` that checks the result the user cares about
- [ ] The test follows the manual test case: same steps, same expected result
- [ ] No `test.only`, no `page.pause()`

## Session 2 — Assertions and reliability

- [ ] Assertions are **web-first**: `await expect(locator).toHaveText(…)`, not `expect(await locator.textContent())` or a value read into a variable first
- [ ] No hard waits of any kind: no `waitForTimeout`, no `setTimeout` promise — the test waits for a condition instead
- [ ] Each test checks the **outcome** the user cares about (the page they land on, the number that changed, the data saved) — not just that a click happened or a toast appeared
- [ ] Each test **can fail**: break the feature on purpose (comment out the key action) and the test goes red
- [ ] Every negative check (`toBeHidden`, `not.toBeVisible`, `toHaveCount(0)`) has a positive check proving the locator finds the element when it should
- [ ] No retries, longer timeouts or `test.slow()` added to make a test pass
- [ ] The test sets up its own state — it doesn't rely on another test running first, on a hard-coded record id, or on values that exist only on one machine
- [ ] It passes 20 out of 20 with `--repeat-each=20` and with `--shuffle`

## Session 3 — Structure and isolation

- [ ] Locators live in page objects; tests read like the manual test case
- [ ] Page-object methods are named after what the user does; assertions stay in the tests
- [ ] Shared parts of the page (header, menus) are one component, not copied into every page object
- [ ] A test that changes server data uses its own fresh account or data, never a shared demo account
- [ ] Data-driven tests: each row has a clear name, and one failing row doesn't hide the others

## Session 4 — Fixtures, auth and mocking

- [ ] Repeated setup is a fixture, not copied `beforeEach` code; cleanup comes after `use()`
- [ ] Login happens once (setup project + `storageState`), not in every test
- [ ] Mocks change only what the test is about, and the test asserts what the UI does with it
- [ ] A mocked test doesn't claim to test the real backend

## Session 5 — API tests

- [ ] Every request checks the status **and** the body (`toBeOK()` or the exact status, then the fields that matter)
- [ ] Body checks use `toMatchObject` / `expect.any()` for the contract — not `toEqual` on the whole response, and not `JSON.stringify(body).toContain(…)`
- [ ] Negative cases cover missing and invalid input, no token (401) and the wrong role (403)
- [ ] Every test creates its own data with unique names and deletes it, even when the test fails (a fixture)
- [ ] No test changes or deletes data it didn't create
- [ ] **Secrets and auth:** no tokens, passwords or `.env` files committed; credentials come from `support/env.ts` / environment variables
- [ ] **Secrets and auth:** no wrong-password tests against shared accounts (they lock after 3 attempts)
- [ ] Long flows use `test.step`, so the report shows which step failed
