# SCRUM-102 workflow — from user story to spec files

**Author:** Tram Thi Nhu Pham
**Tool and model:** Claude Code, Claude Opus 5.5 (`claude-opus-5-5`)
**Goal:** At the end, `products/toolshop/specs/` holds seven `@SCRUM-102` spec files that cover every AC of SCRUM-102, generated from `specs/SCRUM-102-homework-test-plan.md`, green on `toolshop-regression` with `--repeat-each=3`, and with every gap or defect named.
**Browser:** Chromium only (`toolshop-regression`, `toolshop-integration`). Firefox is out of scope for this homework.
**User story:** `.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md`

All paths are relative to `tests/session-6/qa-workflow-playwright-mcp-agent`.

## Before you run

Check each item. If one fails, fix it as written here or stop. Never start step 1 on a red baseline: you could not tell your failures from the ones that were already there.

| # | Must be true | Check | If not |
|---|---|---|---|
| 1 | You are on branch `hw/s6`, not `main` | `git branch --show-current` | `git checkout -b hw/s6` (or `git checkout hw/s6`) |
| 2 | Dependencies and Chromium are installed | `ls node_modules/@playwright/test` and `npm run test:foundation` | `npm install` and `npx playwright install chromium` |
| 3 | `.env` exists with `BASE_URL` and the six `TEST_TOOLSHOP_CUSTOMER{1,2}_{EMAIL,PASSWORD,NAME}` keys. `_NAME` is the greeting name: Jane Doe, Jack Howe | `grep -c TEST_TOOLSHOP .env` gives 6 | Copy `.env.example` and fill in the public demo values from the user story. Never commit `.env` |
| 4 | The baseline is green before you change anything | `npm run preflight` | Stop. Report the failing check and its error. Fix it only if the cause is the machine, not the framework design, and note the fix in the run log |
| 5 | The agent tool was started **from this folder**, so it loads `.claude/agents/` and `.mcp.json` | Claude Code: `/mcp` shows `playwright-test` connected, `/agents` lists planner, generator and healer. Copilot: the Agent dropdown lists the three agents | Restart the tool from this folder and approve the server. Do not go on without the planner and generator |
| 6 | The seven target spec files and `specs/SCRUM-102-homework-test-plan.md` do not exist yet, or you agreed to overwrite them | `ls` the paths in steps 2 and 3 | Ask before overwriting |

## Guardrails

These apply to every step and every agent. Paste them at the top of every agent prompt; agents do not see earlier chats.

- **Shared environment.**
  - At most **2 orders per run**, both from `integration/orders/order-confirmation.spec.ts`, Chromium only.
  - No regression test and no exploring agent clicks the **second** "Confirm" on step 4.
  - Run the integration spec only when it changed; never with `--repeat-each`.
  - No load or security tests.
- **Demo accounts.**
  - Sign in with the right password only. Never send a wrong password to a demo account: it locks for the whole cohort. The rejected sign-in uses `createUnknownEmail(uniqueId)`.
  - Never change a profile, address or password.
- **Never make a red test green by:**
  - weakening, removing or loosening an assertion that matches the story (exact texts come from `MESSAGES` / `PAYMENT_ERRORS`);
  - adding `waitForTimeout`, a bare timeout number, `test.only`, `test.skip` or `test.fixme` without a reason;
  - changing `retries`, `workers` or timeouts in `playwright.config.ts` or `products/toolshop/projects.ts`;
  - working around an app defect in a flow.

  If the app is wrong, keep the story's assertion, add `test.fail()` and `tc(id, { issue: 'DEF-xx/KI-x: …' })`, and report it.
- **Files.**
  - May be created or changed: `specs/SCRUM-102-homework-test-plan.md`, the seven spec files of step 3, and `products/toolshop/pages/`, `flows/`, `models/`, `helpers/` (plus `pages/toolshop.index.ts`), only to add what does not exist yet.
  - Read-only: `playwright.config.ts`, `products/toolshop/projects.ts`, `shared/`, `scripts/`, `.claude/`, `.github/`, `.mcp.json`, `.vscode/`, `package.json`, the two SCRUM-101 demo specs.
  - Never read by an agent: `specs/toolshop-checkout-test-plan.md`. A person reads it **after** step 2 to look for missed scenarios.
- **Git.** No agent runs `git add`, `commit`, `push`, `checkout` or opens a pull request. A person does that after the review in Part C.

---

## Step 1 — Read the story

- **Input:** `.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md`
- **Output:** a summary in the chat: a table AC → required tests (the homework table), business rules 1–8, Known Issues 1 and 2, and what is out of scope.
- **Done when:** all seven ACs (AC1, AC2, AC3, AC3a, AC4, AC5, AC6), all 8 rules and both known issues are listed, and each AC has at least one row of required tests.
- **Stop and ask when:** the story has changed since 2026-12-19 (new AC, new known issue), or an AC cannot be tested without breaking a guardrail.

**Prompt:**

```
Read .github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md and ../homework/README.md (Part B).
Do not open specs/toolshop-checkout-test-plan.md.

Give me, in at most 40 lines:
1. A table: AC (AC1, AC2, AC3, AC3a, AC4, AC5, AC6) | what must be tested (from Part B) | target spec file.
2. Business rules 1–8, one line each, with the AC they belong to.
3. Known Issues 1 and 2: how each could be tested, or why it cannot.
4. Out of scope, with a reason (load/security tests, anything that would need a wrong password
   or a changed demo account).
Do not write files and do not open a browser.
```

## Step 2 — Plan (`playwright-test-planner`)

- **Input:** the user story, the step 1 summary, `.github/skills/toolshop-playwright-framework/SKILL.md`, seed `products/toolshop/seed.spec.ts` (project `toolshop-seed`).
- **Output:** `specs/SCRUM-102-homework-test-plan.md`
- **Done when:**
  - The plan has an **AC → scenario table** in which every AC and every rule 1–8 has a scenario, or a reason in "Out of scope".
  - Every row of the homework table (Part B) has a scenario, with steps and expected results that use the story's exact texts.
  - Each scenario names its spec file. Only the AC6 scenarios place an order.
  - Known Issue 1 has a scenario marked "expected to fail".
- **Stop and ask when:**
  - The planner wants to click the second "Confirm", sign in with a wrong password, or change an account.
  - The seed does not start ("Project toolshop-seed not found": reconnect `playwright-test` with `/mcp`).
  - The app behaves differently from the story in a way the plan must decide on (a new defect).
- **After the step (a person):** compare with `specs/toolshop-checkout-test-plan.md` and add the scenarios you missed to **your** plan by hand. Log what you added.

**Prompt:**

```
Use the playwright-test-planner agent.

First read: .github/skills/toolshop-playwright-framework/SKILL.md and the user story
.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md. Do NOT read
specs/toolshop-checkout-test-plan.md.

<paste the Guardrails section>

Explore the app from the seed products/toolshop/seed.spec.ts (baseURL from .env). Use a new guest
with a unique email (guest+<timestamp>@example.com) and products found through /api/products.
You may sign in as customer@practicesoftwaretesting.com with its correct password from .env.
NEVER click the second "Confirm" on step 4 (it places a real order).

Check and write down in the plan, under "Facts found while exploring":
- the out-of-stock product page (is "Add to cart" disabled?);
- /account/invoices: its columns, sort order and page size. No page object exists for it yet.

Save the plan to specs/SCRUM-102-homework-test-plan.md with:
- Scope (in / out with a reason) and Test data (fixtures: catalogue, guest, uniqueId, customer;
  createUnknownEmail for the rejected sign-in).
- An AC → scenario table covering AC1, AC2, AC3, AC3a, AC4, AC5, AC6 and rules 1–8.
- Scenarios numbered <AC section>.<n> (1.x = AC1 … 7.x = AC6), each with: title, steps, expected
  result with the exact message, and the target spec file:
    AC1 regression/cart/add-to-cart.spec.ts   AC2 regression/cart/cart.spec.ts
    AC3 regression/auth/sign-in.spec.ts       AC3a regression/guest/guest-checkout.spec.ts
    AC4 regression/billing/billing-address.spec.ts   AC5 regression/payment/payment.spec.ts
    AC6 integration/orders/order-confirmation.spec.ts (the ONLY file that places orders: 2)
- Must include at least: AC1 quantity > 1 updates the badge, out-of-stock cannot be added;
  AC2 line totals + cart total, change quantity, delete item; AC3 valid and rejected sign-in;
  AC3a empty fields, invalid email, valid guest with an empty step 3; AC4 lookup fills the address,
  a missing mandatory field disables Proceed; AC5 the five methods and their fields, invalid
  values for Credit Card, Bank Transfer and Gift Card, values kept when switching;
  AC6 one guest order, one logged-in order found under Invoices.
- Known Issue 1 as its own scenario, "expected to fail". Leave out values that hit known
  defects DEF-01/DEF-02, or give them their own "expected to fail" scenario.
- AC6: the demo account is shared by the cohort, so the newest invoice may not be ours. Find our
  invoice by its number, not by position.
Stop when the file is saved and tell me which ACs or rules have no scenario.
```

## Step 3 — Generate (`playwright-test-generator`)

Run it **one AC at a time** (AC1 → green → AC2 …): one spec file per prompt, in a new chat each time.

- **Input:** `specs/SCRUM-102-homework-test-plan.md`, the skill file, `specs/FRAMEWORK-GUIDE.md` §4–§8 and §12, the existing code listed in the prompt.
- **Output:**

  | AC | Spec file (in `products/toolshop/specs/`) |
  |---|---|
  | AC1 | `regression/cart/add-to-cart.spec.ts` |
  | AC2 | `regression/cart/cart.spec.ts` |
  | AC3 | `regression/auth/sign-in.spec.ts` |
  | AC3a | `regression/guest/guest-checkout.spec.ts` |
  | AC4 | `regression/billing/billing-address.spec.ts` |
  | AC5 | `regression/payment/payment.spec.ts` (with the Known Issue 1 test) |
  | AC6 | `integration/orders/order-confirmation.spec.ts` |

  Plus only what is missing: `products/toolshop/pages/invoices.page.ts` and its line in `toolshop.index.ts`, and a flow method if a journey is repeated.
- **Done when:**
  - Every scenario of the plan for that AC is a test whose title starts with its `TC-<id>:`.
  - `npm run typecheck` and `npm run lint:tags` pass.
  - `grep -rnE "page\.(getBy|locator|goto)|waitForTimeout|timeout: [0-9]|@example|practicesoftwaretesting|welcome01" products/toolshop/specs` gives no hit.
- **Stop and ask when:**
  - The generator wants to change a read-only file, rewrite an existing page or flow method, or copy an existing one.
  - A scenario cannot be written without a locator in the spec.
  - The app does not match the plan.

**Prompt:**

```
Use the playwright-test-generator agent.

First read: .github/skills/toolshop-playwright-framework/SKILL.md, specs/FRAMEWORK-GUIDE.md (§4–§8, §12)
and specs/SCRUM-102-homework-test-plan.md, section <ACx>.

<paste the Guardrails section>

Write products/toolshop/specs/<file from the table> for scenarios <x.1–x.n> of the plan.

Reuse what exists. Do not write it again:
- fixtures (products/toolshop/fixtures/toolshop.fixture.ts): ui, checkout, catalogue (inStock(n),
  outOfStock()), guest, uniqueId, customer, customers; `page` only for waitForResponse/toHaveURL
- CheckoutFlow (flows/checkout.flow.ts): addToCart, openCart, proceedFromCart, signInOnStep2,
  submitRejectedLogin, continueAsGuest, proceedAsGuestToBilling, proceedAsCustomerToBilling,
  fillBillingAddress({prefilled}), proceedToPayment, reachBillingAsGuest, reachPaymentAsGuest,
  fillCreditCard/BankTransfer/GiftCard, payWith, expectFieldRejected/Accepted, confirmOrder
- pages in pages/toolshop.index.ts and their `elements`; models: MESSAGES, PAYMENT_ERRORS,
  PAYMENT_METHOD_LABELS, INSTALLMENT_LABELS, CART_COLUMNS, createUnknownEmail, the payment templates;
  helpers: money, lineTotal

When a page object does not exist (the Invoices page has none): create
products/toolshop/pages/<name>.page.ts extending ToolshopBasePage, with every locator in elements = {},
add ONE line to toolshop.index.ts, and use it as ui.toolshop.<name>Page. Never put a locator in a spec.
A journey you need in more than one test goes into CheckoutFlow as a new method; do not change the
existing methods.

Rules for every test:
- import test/expect only from the toolshop fixture; tc() on every test; the describe has
  @toolshop @UI <domain> @SCRUM-102 and the jira + ac annotations; @smoke only for the main positive
  test of the file; @auth on the file that types credentials.
- // Arrange // Act // Assert; the // spec: and // seed: header lines.
- Assert the outcome the AC names, with the exact constant. When the app shows a value that comes from
  somewhere you can read (an API response, the product data), assert that exact value, not just
  "not empty".
- Timeouts only as Wait.* constants, also inside test.fail() tests. No waitForTimeout.
- Known defect: assert the story's behaviour, add test.fail() and tc(id, { issue: 'DEF-xx/KI-x: …' }).
- AC5: never click Confirm. AC6: exactly 2 tests, each places one order through confirmOrder() or
  two clicks of Confirm; the logged-in test finds its invoice by number with the Invoices page object.

You may open the browser to check locators, but never click the second Confirm.
Do not run the tests. When done, run `npm run typecheck` and `npm run lint:tags`, fix what they report
in your files only, and list the files you created or changed.
```

## Step 4 — Check without the app

- **Input:** the files from step 3.
- **Output:** the results of the two commands, pasted into the run log.
- **Done when:** `npm run typecheck` exits 0, and `npm run test:unit` shows `0 failed` (layout rules + tag lint). `npm run preflight` is green as a whole.
- **Stop and ask when:**
  - A check fails in a file the workflow may not change. That is a framework problem: report it, do not "fix" the check.
  - A fix would need a read-only file.

**Prompt:**

```
Run, from tests/session-6/qa-workflow-playwright-mcp-agent:
  npm run typecheck
  npm run test:unit
Show the summary line of each. If something fails, say which file and rule, and fix it only in the
files created in step 3. Never edit scripts/, shared/ or the configs to make a check pass.
Do not run any Toolshop test.
```

## Step 5 — Run and heal (`playwright-test-healer`)

- **Input:** the spec files and the failures of the commands below.
- **Output:** passing tests, or a written reason for each test that does not pass (defect `test.fail()`, environment ENV-01, or "needs a person").
- **Done when:**
  - `npx playwright test --project=toolshop-regression --grep @SCRUM-102 --repeat-each=3 --retries=0` shows 0 failed and 0 flaky.
  - `npx playwright test --project=toolshop-integration --grep @SCRUM-102` passes once (2 orders).
  - Every `test.fail()` has an `issue`.
- **Stop and ask when:**
  - A test still fails after **3** healing attempts.
  - The fix would weaken an assertion, or would touch a read-only file.
  - Two or more tests fail for the same new reason (probably the app or the environment).
  - The browser does not start (missing system libraries). That is the machine: report it, do not heal.
  - An integration test failed **after** the order was placed. Do not re-run it in a loop: each run places 2 more orders.

**Prompt:**

```
Use the playwright-test-healer agent.

First read .github/skills/toolshop-playwright-framework/SKILL.md (sections "Rules of the shared
environment" and "Known defects") and specs/FRAMEWORK-GUIDE.md §13.4.

<paste the Guardrails section>

Run: npx playwright test --project=toolshop-regression --grep @SCRUM-102 --retries=0
For each failing test, at most 3 attempts:
1. Find the layer of the cause: locator → page object; timing → flow (Wait.*, wait for a condition);
   test data → fixture/template; shared host dropped a request → ENV-01 retry where the request is made.
2. If the app does not do what the story says, do NOT change the assertion: add test.fail() and
   tc(id, { issue: 'DEF-xx: <what is wrong>' }) and tell me.
You may change: the seven SCRUM-102 spec files, products/toolshop/pages/*.page.ts (only locators you
need), and new methods in flows/checkout.flow.ts. Nothing else.
Then run the same command with --repeat-each=3. Report: initial result, each fix (file, cause, layer),
final result, and every test you could not heal, with the reason.
Do NOT run the integration project; I run it myself once at the end.
```

## Step 6 — Report coverage

- **Input:** the plan, the spec files, the results of step 5.
- **Output:** the table below, filled in.
- **Done when:** every AC has at least one test id that exists in its spec file (`npx playwright test --list --grep @SCRUM-102`), a result from step 5, and an explicit gap (or "none").
- **Stop and ask when:** an AC from the homework table has no test.

**Prompt:**

```
From specs/SCRUM-102-homework-test-plan.md, the output of
`npx playwright test --project=toolshop-regression --project=toolshop-integration --grep @SCRUM-102 --list`
and the step 5 results, fill the coverage table of ../homework/SCRUM-102-workflow.md:
AC | test ids | spec file | result | gap. A gap is any line of the AC or a business rule with no test,
a test marked test.fail(), or a check that is weaker than the story. Do not invent results.
```

| AC | Tests (TC ids) | Spec file | Result | Gap |
|---|---|---|---|---|
| AC1 | TC-1.1, 1.2, 1.3, 1.4, 1.5 | `regression/cart/add-to-cart.spec.ts` | 5 passed ×3 | none |
| AC2 | TC-2.1, 2.2, 2.3, 2.4 | `regression/cart/cart.spec.ts` | 4 passed ×3 | Continue Shopping only checked as visible, not clicked |
| AC3 | TC-3.1, 3.2, 3.3 | `regression/auth/sign-in.spec.ts` | 3 passed ×3 | "Already logged in **before** the cart" (last line of AC3) not tested: needs a login page object |
| AC3a | TC-4.1, 4.2, 4.3, 4.4; order: TC-7.1 | `regression/guest/guest-checkout.spec.ts` | 4 passed ×3 | none |
| AC4 | TC-5.1, 5.2, 5.3, 5.4 (`test.fail`, DEF-01) | `regression/billing/billing-address.spec.ts` | 4 passed ×3 (5.4 failed as expected) | **DEF-01**: Street is required though optional. Country not cleared in 5.3 (select) |
| AC5 | TC-6.1 … 6.6, 6.7 (`test.fail`, KI-1) | `regression/payment/payment.spec.ts` | 7 passed ×3 (6.7 failed as expected) | **Known Issue 1** still occurs. Known Issue 2: manual only (<300 ms window). DEF-02 over-long gift card values left out |
| AC6 | TC-7.1 (guest), TC-7.2 (logged in + Invoices) | `integration/orders/order-confirmation.spec.ts` | 2 passed, 1 run, Chromium (2 orders) | "At the top" checked as "on the first page, by invoice number" (shared account) |

Business rules: BR1 → 3.2, 4.4, 7.1 · BR2 → 2.4 · BR3 → 1.5 · BR4 → 2.1, 2.2 · BR5 → 5.3, 5.4 · BR6 → 6.1, 6.3–6.5 · BR7 → 7.1, 7.2 · BR8 → 1.4.

Browser: Chromium only, as agreed for this homework. Firefox is out of scope.

---

## Run log

| Run | Steps | What went wrong | What I changed in the workflow | Fixed by hand? |
|---|---|---|---|---|
| 0 | Before you run | The session had been started from the **repo root**, so `/agents` had no planner, generator or healer and `playwright-test` was not connected. The steps were carried out by the main Claude Code agent with the same prompts, using the Playwright MCP browser and the CLI | Added check 5 to "Before you run": the tool must be started from this folder, with the three agents and `playwright-test` listed; do not go on without them | – |
| 0 | Before you run | `npm run preflight` was red **before any change**, for 2 reasons. (1) `structure.spec.ts`: Git `core.autocrlf=true` checks out `toolshop.index.ts` with CRLF, so the regex `…;$` never matches. (2) `tag-lint.spec.ts`: `execFileSync('npx', …)` gives `spawnSync npx ENOENT` on Windows. Then the foundation smoke failed: browsers for Playwright 1.66 not installed | Added check 4: a red baseline stops the workflow, and only machine-caused failures are fixed, with a note here | **Yes**: `split(/\r?\n/)` in `scripts/unit/structure.spec.ts`; `node <playwright>/cli.js` instead of `npx` in `scripts/unit/tag-lint.spec.ts`. Ran `npx playwright install chromium firefox` |
| 1 | 2 | Plan written. Comparing it afterwards with `specs/toolshop-checkout-test-plan.md` showed I had missed BR2 (empty cart cannot proceed) and the 4-digit CVV boundary | Step 2 now says rules 1–8 must each have a scenario, and lists the comparison as a person's task after the step | Yes: added TC-2.4 and CVV `12345`/`1234` to the plan and to the specs |
| 2 | 3–5, AC1 + AC2 | 8/8 passed at once. Looked again: TC-2.3 checks the kept row and the total, TC-1.2 checks the badge and the cart row. Nothing to change | – | No |
| 3 | 3–5, AC3, AC3a, AC4 | The DEF-01 test was written with `toBeEnabled({ timeout: 5_000 })`, a bare number, which the guardrails forbid. The unit checks do not catch it; review did | Step 3 prompt: "Timeouts only as Wait.* constants, also inside test.fail() tests"; step 3 "done when" grep includes `timeout: [0-9]` | Yes: `Wait.SHORT` |
| 4 | 3–5, AC5, AC6 | 7/7 and 2/2 passed. AC6 ran once on Chromium: **2 orders placed** | – | No |
| 5 | Review | TC-5.2 passed but only checked that Street, City and State were "not empty": any value, even a wrong one, would pass (see Review) | Step 3 prompt: "when the value comes from somewhere you can read, assert that exact value" | Yes: TC-5.2 now compares with the lookup response |
| 6 | 5 (Firefox) | A first Firefox run failed with `browserType.launch: Host system is missing dependencies! gkcodecs.dll` (the SCRUM-101 demo spec too, so it was the machine). The homework only needs Chromium | Scope set to Chromium only (header and "Before you run"). Step 5 stop rule: a browser that does not start is reported, never healed | No |
| 7 | Check your work | `npm run selfcheck -- --no-run` (repo root): "Scans" and "List tests" fail. Scans flags `test.only` inside `qa-workflow-playwright-mcp-agent/node_modules/playwright/types/test.d.ts` and old `skip`s in sessions 2 and 5. "List tests" fails with "Requiring @playwright/test second time": the root config also loads this folder, which has its own `node_modules`. Both come from the folder's own install, not from the SCRUM-102 files | None possible in the workflow; reported in the PR | No |
| 7 | Check your work | ESLint warnings in my files: missing blank lines between `test.step` blocks in `payment.spec.ts`; "no assertions" on tests whose assertions are in `checkout.expect…` and `expectFieldRejected` (false positives) | – | Yes: blank lines added |

**Results of the last run (2026-12-26):**

```
npm run preflight                                                    → typecheck ok, unit 22 passed, foundation 1 passed
npx playwright test --project=toolshop-regression --grep @SCRUM-102 --repeat-each=3   → 81 passed (1.2m)
npx playwright test --project=toolshop-integration --grep @SCRUM-102                  → 2 passed (12.0s), 2 orders
npm run selfcheck -- --no-run (repo root)                                             → TypeScript PASS, Lint PASS (warnings), Scans FAIL, List tests FAIL (see run 7)
```

## Review

**Tests I broke on purpose** (each change undone afterwards, then all three passed again)

| Test | What I broke | The error I got |
|---|---|---|
| TC-1.2 (AC1) Adding a quantity above 1 updates the badge | Commented out `productPage.setQuantity(3)` | `expect(locator).toHaveText(expected) failed` · Locator `getByRole('navigation').getByTestId('cart-quantity')` · Expected `"3"` · Received `"1"` |
| TC-2.3 (AC2) Deleting an item removes it | Commented out `cartPage.deleteItem(removed.name)` | `expect(locator).toBeVisible() failed` · Locator `getByRole('alert').filter({ hasText: 'Product deleted.' }).last()` · `element(s) not found` |
| TC-4.2 (AC3a) Empty fields show the three required errors | Commented out `guestStep.submit({})` | `expect(locator).toHaveText(expected) failed` · Locator `getByTestId('guest-email-error')` · Expected `"Email is required"` · `element(s) not found` |

**The weak spot I fixed:** TC-5.2 (AC4, "the lookup fills the address"). It asserted `not.toHaveValue('')` on Street, City and State, so it passed with **any** value: a stale profile pre-fill, a wrong lookup or a value typed by another step. AC4 says the fields are filled **by the postcode lookup**. The test now waits for the `/api/postcode-lookup` response (`page.waitForResponse`, allowed in specs) and asserts that each field equals the `street`, `city` and `state` of that response (today: Autarboulevard, Stroe, Groningen). It passed `--repeat-each=3`.
