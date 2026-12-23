# Definition of Done (DoD): Toolshop

> **Playwright automation for Toolshop: new or changed tests**
>
> Applies to every story or ticket (SCRUM-…) that adds or changes automation in the framework: page objects, components, flows, fixtures, models, helpers, services and specs under `shared/` and `products/toolshop/`.
> How the framework works is in [FRAMEWORK-GUIDE.md](FRAMEWORK-GUIDE.md); this file only says *how we check that a change is done*.

Commands below are for this workspace. **In the course repo** (`playwright-workshop`, branch `qa/s6`) use the `npm run` scripts, or add `-c playwright.toolshop.config.ts` to a plain `npx playwright test`; the course `playwright.config.ts` stays untouched.

---

## Per story / ticket

| # | Criterion | Verification |
|---|-----------|--------------|
| 1 | **Acceptance-criteria coverage**: every AC and business rule of the story maps to at least one test case, or is marked out of scope or manual-only with a reason | `AC → TC → spec file` table in the test plan (`specs/<feature>-test-plan.md`) and in the PR description or run report |
| 2 | **Positive, negative and edge cases considered**, not only the happy path, unless the story limits the scope (the SCRUM-101 demo is happy path only) | Test plan review |
| 3 | **Traceability**: each describe carries the ticket tag (`@SCRUM-102`) and the `jira` and `ac` annotations; each test has a `tc` annotation and a title that starts with its TC id | `npm run lint:tags` |
| 4 | **Defects and gaps recorded**: a failing AC is a defect (DEF-…) with evidence; an environment problem is ENV-…; a requirement gap or oddity is OBS-…. None is left implicit | Report in `reports/<ticket>-….md` |
| 5 | **Report written**: results, healing log, defects and DoD status of the run | `reports/<ticket>-….md` |

---

## Per file (page, component, flow, fixture, model, helper, service)

| # | Criterion | Verification |
|---|-----------|--------------|
| 1 | **Fully implemented**: no stubs, empty bodies or placeholders. A `TODO` only with a ticket key | `grep -rn "TODO" shared products \| grep -vE "[A-Z]+-[0-9]+"` → 0 hits |
| 2 | **Compiles clean** in strict mode | `npm run typecheck` |
| 3 | **Lint clean** (course repo) | `npx eslint shared products playwright.toolshop.config.ts` |
| 4 | **Correct name and location**: suffix `.page.ts`, `.component.ts`, `.flow.ts`, `.fixture.ts`, `.model.ts`, `.template.ts`, `.const.ts`, `.helper.ts`, `.service.ts`, in its folder under `products/toolshop/` (FRAMEWORK-GUIDE §3) | Review |
| 5 | **Page-object shape**: every locator lazy inside `elements = {}`, named `<purpose><ElementType>`; constructor takes `Page` only; extends `ToolshopBasePage`; action methods do not assert | Review |
| 6 | **Locator strategy**: `getByRole` → `getByLabel` → `getByPlaceholder`/`getByText` → `getByTestId` (`data-test`) → CSS. A CSS `locator()` has a comment saying why and is scoped to a parent where one exists; no bare `.nth()`/`.first()` where a row or parent filter works | `grep -rn "locator(\|\.nth(" products/toolshop/pages products/toolshop/components` + review |
| 7 | **No hard waits**: no `waitForTimeout` or `setTimeout`; every timeout is a `Wait.*` constant (`Wait.EXPECT` only in assertions) | `npm run test:unit` ("no hard waits") + `grep -rnE "timeout: [0-9]" shared products` → 0 hits |
| 8 | **Registered**: a new page has one line in `toolshop.index.ts` (alias pattern) and is reachable as `ui.toolshop.<page>`; a new fixture is added to `toolshop.fixture.ts` | `npm run test:unit` ("a page index exports page classes only") + `npm run typecheck` |
| 9 | **Reuse before create**: no duplicate page objects, locators or flow steps; the checkout journey goes through `CheckoutFlow`; a UI block on several pages is a component | Review |
| 10 | **Clean dependencies**: imports relative and down only; `shared/` never imports a product; `process.env` only in `shared/config/`; `Logger` instead of `console.log`; no silent `catch` | `npm run test:unit` (layout rules) + review |
| 11 | **Public API documented**: JSDoc on public page, flow, fixture and helper members whose purpose is not obvious from the name | Review |
| 12 | **Pure helpers and templates unit-checked** in `products/toolshop/unit/` | `npm run test:unit` |

---

## Per test spec

| # | Criterion | Verification |
|---|-----------|--------------|
| 1 | **Uses the product fixture**: `test`/`expect` from `products/toolshop/fixtures/toolshop.fixture.ts`, never from `@playwright/test` | `npm run test:unit` ("specs import test/expect from their product fixture") |
| 2 | **Structure**: `// Arrange`, `// Act`, `// Assert`; title `TC-<id>: <behaviour in sentence case>`; `test.describe` at most 2 levels; about 10 tests per file at most; `// spec:` (and `// seed:` when generated) header pointing to the test plan | Review |
| 3 | **Meaningful assertions**: every test asserts the AC outcome with web-first assertions; exact texts from `MESSAGES` / `PAYMENT_ERRORS`, never weakened to a partial match the story does not allow | Review |
| 4 | **Independent**: no reliance on other tests or on order; each test builds its own cart and guest | `--workers=4` and a single-test run |
| 5 | **Own, synthetic data**: guest emails from the `guest`/`uniqueId` fixtures; products from the `catalogue` fixture (no hard-coded ids, names or prices); demo customers only through `customers`/`customer` | `grep -rnE "@example\|practicesoftwaretesting\|welcome01\|http" products/toolshop/specs` → 0 hits |
| 6 | **No raw locators or navigation in specs**: all element access through page objects and flows | `npm run test:unit` ("specs hold no raw locators and no navigation") |
| 7 | **Tagged**: describe `@toolshop`, `@UI`/`@API`, one domain (`@cart`, `@guest`, `@billing`, `@payment`, `@orders`, or `@auth` when it types credentials), the ticket; each test exactly one tier through `tc()` (`@smoke` only for the main positive case of a feature) | `npm run lint:tags` |
| 8 | **Stable**: passes `--repeat-each=2` on Chromium with `--retries=0`. Specs that place orders: one run per browser is enough | `npx playwright test <spec> --project=toolshop-regression --repeat-each=2 --retries=0` |
| 9 | **Cross-browser**: passes on `toolshop-*-firefox` too, unless the story limits it to Chromium (SCRUM-101) | `npm run test:toolshop:firefox -- <spec>` |
| 10 | **Can fail**: the expectation was broken once, the test went red, and the change was reverted | Noted in the report or PR |
| 11 | **Known issues marked correctly**: an app defect is `test.fail()` plus `tc(id, { issue: 'DEF-…' })` and asserts the story's expected behaviour; behaviour that cannot be reproduced in automation is `test.fixme()` with a reason; flaky is `@quarantine` plus `issue`. No committed `.only`, no unexplained `.skip`/`.fixme` | `npm run lint:tags` + `grep -rn "\.only(\|\.skip(" products` |

---

## Per PR (merge gate)

> The course CI (`.github/workflows/playwright.yml`) runs only the course tests in `tests/`. Until it runs the framework, "green" below means a local run with the result pasted in the PR or the report.

| # | Criterion | Verification |
|---|-----------|--------------|
| 1 | Type check, layout rules, tag check and foundation smoke pass | `npm run preflight` |
| 2 | Lint clean (course repo) | `npx eslint shared products playwright.toolshop.config.ts` |
| 3 | New and changed specs green on Chromium (and Firefox unless out of scope) against the course Toolshop (`BASE_URL=http://45.77.169.70:4200`) | Local run summary in the PR |
| 4 | Smoke suite still green | `npm run test:toolshop:smoke` |
| 5 | Failure artefacts usable: a forced failure of the new spec shows the `final-state` screenshot (and an `environment` annotation if the host misbehaved) | Spot check in the HTML report |
| 6 | `playwright.config.ts` retries and timeouts unchanged (in the course repo the grader compares it with the template) | `git diff` of the config |
| 7 | Only the intended files staged: never `.env`, `.mcp.json`, `node_modules/`, `test-results/`, `playwright-report/` | `git diff --cached --name-only` |
| 8 | Work on `qa/s6`; no commit to `main`, no force-push; PR title and description carry the ticket and the `AC → TC → spec` table | Reviewer |
| 9 | At least one peer review approved, AI-generated code included; nobody merges their own PR unreviewed | PR approval |
| 10 | Docs updated when a pattern changes: `FRAMEWORK-GUIDE.md`, the skill `.github/skills/toolshop-playwright-framework/SKILL.md`, and new keys in `.env.example` (Toolshop's own through `ToolshopVars`) | Reviewer |

---

## Shared-environment checks (every run)

| # | Criterion | Verification |
|---|-----------|--------------|
| 1 | Runs only against the course Toolshop or a local one | Review of `BASE_URL` in the report |
| 2 | Demo accounts unchanged: no password or profile change, no wrong password sent to them | Review of specs and flows |
| 3 | No load or security testing; `--repeat-each` kept low on specs that place orders | Review of the commands in the report |
| 4 | Orders placed by the run counted in the report | Report |

---

## Explicit "not done" signals

- An AC or business rule with no test case and no documented reason
- A placeholder body, or a `TODO` without a ticket key
- `npm run typecheck`, `npm run test:unit` or `npm run lint:tags` fails
- `waitForTimeout`, a bare timeout number, or a CSS locator without a reason
- A spec imports from `@playwright/test`, or uses `page.getBy…`, `page.locator()` or `page.goto()`
- A test passes only in a given order, or fails under `--repeat-each=2`
- An assertion weakened so that it no longer matches the story, or a defect worked around in a flow
- Retries or timeouts in `playwright.config.ts` changed to make a test pass
- `.only` committed, or `.skip`/`.fixme`/`test.fail()` without a reason or issue
- A new page object not listed in `toolshop.index.ts`
- Hard-coded product ids, prices or guest emails in a spec
- Secrets committed, or `.env` / `.mcp.json` staged
