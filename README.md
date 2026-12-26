# Playwright Workshop for QA

Course repository for the KMS QC Guild **Playwright Workshop for QA** — 6 sessions that take you from manual testing to writing, running and maintaining Playwright UI and API tests.

| | |
|---|---|
| Playwright | **1.65.1** (pinned — don't upgrade during the course) |
| Language | TypeScript |
| Node.js | current LTS, **22 or newer** |
| Practice app | Toolshop — <http://45.77.169.70:4200> |
| API docs (Swagger) | <http://45.77.169.70:8091/api/documentation> |

## Practice app: Toolshop

Our own deployment of Testsmith's open-source [practice-software-testing](https://github.com/testsmith-io/practice-software-testing), a web shop built for practising test automation. It has a web UI and a documented REST API, and its elements carry stable `data-test` attributes (this repo's config sets `testIdAttribute: 'data-test'`).

Demo accounts (from the upstream README):

| Role | Email | Password |
|---|---|---|
| Admin | admin@practicesoftwaretesting.com | welcome01 |
| Customer | customer@practicesoftwaretesting.com | welcome01 |
| Customer | customer2@practicesoftwaretesting.com | welcome01 |
| Customer | customer3@practicesoftwaretesting.com | pass123 |

The site is **shared by the whole cohort** and its data is reset before every session. Please don't change these accounts' passwords, and don't run load or security tests against it. Tests should create their own data rather than rely on what someone else left behind.

## Pre-work (before Session 1)

1. Install **Node.js** (current LTS), **Git**, **VS Code** and the VS Code extension **Playwright Test for VSCode**.
2. Get your own copy of this repo (your instructor will tell you whether to fork it or use it as a template), clone it, and install:
   ```bash
   npm ci
   npx playwright install --with-deps chromium firefox
   ```
3. Run the smoke test — it must be green:
   ```bash
   npx playwright test smoke
   ```
4. Do the TypeScript exercises in `prework/exercises.ts`, then check them:
   ```bash
   npm run prework
   ```
   To pass: at least **12 of 15** exercises, and **all** async/await exercises (11–15).

## Project layout

```
playwright-workshop/
  tests/
    smoke.spec.ts          pre-work smoke test
    session-1/             in-class exercises (ex1–ex4) and homework for Session 1
    session-2/             broken suite (ex1–ex2), ex3, and homework for Session 2
    session-3/             shop suite (ex1), page objects (ex2), data-driven (ex3)
    session-6/             agentic QA workflow (planner, generator, healer) and homework for Session 6
  pages/                   page objects (from Session 3)
  homework/session-N/      homework brief for each session: test cases + scoring
  prework/                 TypeScript exercises + auto-grader
  docs/review-checklist.md what reviewers look for (grows each session)
  scripts/selfcheck.mjs    run the grader's automatic checks yourself
  playwright.config.ts     browsers, baseURL, reporters — the course template
  .github/workflows/       CI: runs on every pull request
```

## Everyday commands

| Command | What it does |
|---|---|
| `npx playwright test` | Run all tests (Chromium and Firefox), headless |
| `npx playwright test session-1` | Run one folder or file |
| `npx playwright test -g "log in"` | Run tests whose name matches |
| `npx playwright test --headed` | Watch the browser |
| `npx playwright test --project=chromium` | One browser only |
| `npm run test:ui` | UI mode — step through tests, pick locators |
| `npm run report` | Open the last HTML report |
| `npx playwright codegen http://45.77.169.70:4200` | Record clicks to discover locators |
| `npm run selfcheck` | The grader's automatic checks, before you submit |

To point tests at another Toolshop instance, copy `.env.example` to `.env` and change `BASE_URL`.

## In-class exercises

Each hands-on exercise is a file in `tests/session-<N>/`. The test starts as `test.fixme` with TODO comments:
change it to `test`, fill in the steps, and run it.

| Session 1 exercise | File |
|---|---|
| 1 — Login | `tests/session-1/ex1-login.spec.ts` |
| 2 — Search | `tests/session-1/ex2-search.spec.ts` |
| 3 — Filter by category | `tests/session-1/ex3-filter.spec.ts` |
| 4 — Locator review (rewrite brittle locators) | `tests/session-1/ex4-locator-review.spec.ts` |

| Session 2 exercise | File |
|---|---|
| 1 — Read the failures (diagnose, don't fix) | `tests/session-2/broken/` |
| 2 — Fix the timing flakes | the three timing tests in `tests/session-2/broken/` (account, cart, search) — run them with `-g "log in\|confirmation\|only pliers"` |
| 3 — Strengthen weak assertions | `tests/session-2/ex3-weak-assertions.spec.ts` |
| 4 — Find the failure in the evidence | any failing ex3 test, run with `--trace on` |

The Session 2 broken suite starts as `test.describe.fixme` so it doesn't break CI: change it to `test.describe` to run it.

| Session 3 exercise | File |
|---|---|
| 1 — Find the order dependency | `tests/session-3/shop/` (starts as `test.describe.fixme`) |
| 2 — Create page objects | `tests/session-3/ex2-page-objects.spec.ts` + `pages/login-page.ts`, `pages/product-page.ts` |
| 3 — Make it data-driven | `tests/session-3/ex3-data-driven.spec.ts` + `tests/session-3/data/register-errors.json` |
| 4 — Push and read CI | open a draft pull request with your changes and read the run |

Fell behind? Ask the instructor — reference solutions are shared after the exercise, not before.

## Homework and grading

- Homework for session *N* is in `homework/session-N/`. Submit it as a **pull request from branch `hw/sN`** in your copy of this repo, **48 hours before the next session**. Session 6 is the exception: its brief is in [`tests/session-6/homework/`](tests/session-6/homework/README.md), and your instructor sets the due date.
- Run `npm run selfcheck` first: it compiles, lints (missing `await`, hard waits, `test.only`…), scans and runs your tests in random order.
- Grading: automatic checks → a run against a fresh Toolshop → AI review against the session rubric with file:line evidence → **instructor approval**. Feedback arrives as a comment on your pull request within 24 hours of the deadline.
- Don't change `playwright.config.ts` retries or timeouts to make tests pass — the grader compares it with the course template.

## Rules of thumb

- Prefer `getByRole` → `getByLabel` → `getByPlaceholder`/`getByText` → `getByTestId`; CSS/XPath only as a last resort.
- Every action and assertion needs `await`.
- No `page.waitForTimeout()` — wait for a condition instead.
- [playwright.dev](https://playwright.dev) is the reference. Many online tutorials show outdated APIs.

## Session 6 demo: generate the SCRUM-101 tests with agents

The `toolshop-playwright-framework` skill has a **generate-only** mode for the demo. The planner and generator agents write a test plan and two spec files on the branch you have checked out, then stop. This mode does not commit, push, run the generated tests or place an order.

### Set up (once per clone)

```bash
cd tests/session-6/qa-workflow-playwright-mcp-agent
npm ci
npx playwright install chromium
cp -n .env.example .env
```

Then set `BASE_URL=http://45.77.169.70:4200` in the new `.env`. The customer accounts can stay empty: the demo uses guest checkout.

### Run the demo

1. Start Claude Code **from the framework folder**. From the repo root it does not load this folder's agents and `.mcp.json`.

   ```bash
   cd tests/session-6/qa-workflow-playwright-mcp-agent
   claude
   ```

2. Approve the `playwright-test` MCP server when asked. If there is no prompt, type `/mcp` and approve it there.
3. Check that `/mcp` shows `playwright-test` as connected, and that `/agents` lists `playwright-test-planner` and `playwright-test-generator`.
4. Start clean, so that the agents create everything live (run this in another terminal, from the same folder). It deletes the current plan and specs; copy them first if you have changes to keep.

   ```bash
   rm -f specs/toolshop-checkout-demo-test-plan.md \
     products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts \
     products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts
   ```

   To skip the planner and only show the generator, keep the test plan: the skill reuses it. Delete only these files, not the whole `products/toolshop` folder, which holds the framework.

5. Paste this prompt:

   ```
   Use the toolshop-playwright-framework skill to run the SCRUM-101 demo workflow in generate-only mode on the current branch.
   ```

### What you get

| File | Covers |
|---|---|
| `specs/toolshop-checkout-demo-test-plan.md` | The happy-path test plan |
| `products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts` | AC1: add a product to the cart |
| `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts` | AC2: guest checkout and billing address; AC3: payment and invoice |

Claude also runs the typecheck and the unit tests, which do not touch the app. To run the generated tests on Chromium (**this places one real order on the shared Toolshop**):

```bash
npm run test:toolshop
```

### Go back to the committed versions

This overwrites what the agents generated:

```bash
git restore specs/toolshop-checkout-demo-test-plan.md \
  products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts \
  products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts
```

### If something goes wrong

| Problem | Fix |
|---|---|
| The workflow stops: `playwright-test` is pending approval or not connected | Approve or reconnect it with `/mcp`, in a session started from the framework folder |
| The planner or generator agent is missing | Exit, `cd` to the framework folder and start `claude` again |
| `Missing environment key BASE_URL` | Set `BASE_URL` in `.env` |
| `Cannot find module './toolshop/projects'` | The framework files are missing: run `git restore products/toolshop` |
| `tag lint` fails before generating | Expected when both specs are deleted; it should pass once they are generated |
