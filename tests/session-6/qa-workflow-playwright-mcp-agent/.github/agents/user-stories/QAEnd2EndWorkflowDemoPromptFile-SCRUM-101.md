# End-to-End QA Workflow – Demo (SCRUM-101, happy path, 5–10 minutes)

## Workflow Overview
This is a short version of [QAEnd2EndPromptFile.md](QAEnd2EndPromptFile.md) for a live demo. It goes from user story to committed happy-path tests with the planner, generator and healer agents in **about 5–10 minutes**. Exploratory testing is folded into planning, and the report is a short run summary.

**User story:** SCRUM-101 – Toolshop Checkout (Demo, happy path)
**Application:** Toolshop – http://45.77.169.70:4200
**Framework:** the skill `.github/skills/toolshop-playwright-framework/SKILL.md` (reuse `CheckoutFlow`, `ui.toolshop` pages, and the `catalogue` and `guest` fixtures)

| Artifact | Path |
|----------|------|
| User story | `.github/agents/user-stories/SCRUM-101-toolshop-checkout-story-demo.md` |
| Test plan | `specs/toolshop-checkout-demo-test-plan.md` |
| Automation | `products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts`, `products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts` |
| Run summary | `reports/SCRUM-101-demo-run.md` |

| Step | Agent / tool | Time budget |
|---|---|---|
| 1. Read the user story | – | ~0.5 min |
| 2. Plan (with light exploration) | playwright-test-planner | ~2 min |
| 3. Generate | playwright-test-generator | ~3 min |
| 4. Run and heal | playwright-test-healer | ~2 min |
| 5. Run summary | – | ~0.5 min |
| 6. Commit and push | local git over SSH | ~1 min |

> ⚠️ The Toolshop environment is shared by the whole cohort. Happy path only, guest checkout only. Use a unique guest email per run, place at most 1 order per run, and run on Chromium only. Never change demo accounts, and do not run load or security tests.
>
> In the course repo add `-c playwright.toolshop.config.ts` to every `npx playwright` command (the course `playwright.config.ts` is the grader's template and must not change).

---

## 🎯 STEP 1: Read the User Story (~0.5 min)

**Prompt:**
```
Read .github/agents/user-stories/SCRUM-101-toolshop-checkout-story-demo.md and summarise in at most
5 bullets: the 3 acceptance criteria, the test data and the demo constraints (happy path only,
3–4 scenarios, Chromium only, at most 1 order, 5–10 minutes).
```

**Expected Output:** a 5-bullet summary.

---

## 📝 STEP 2: Create the Test Plan (~2 min)

**Prompt:**
```
Use the playwright-test-planner agent to create a happy-path test plan for SCRUM-101.

- Seed: products/toolshop/seed.spec.ts (project toolshop-seed)
- Explore only the pages the 3 ACs touch: one in-stock product page, the cart, the
  "Continue as Guest" tab, the billing address step and the payment step with Cash on Delivery.
  Do not place an order while exploring, and take no screenshots unless a step is unclear.
- Plan 3–4 positive scenarios, numbered 1.1, 2.1, 3.1 (and 4.1 for one end-to-end test):
  AC1 add to cart, AC2 guest checkout and billing address, AC3 pay with Cash on Delivery and get
  an invoice number. No negative, boundary or validation scenarios.
- For each scenario give the AC, steps, the exact expected messages from the story, the test data
  (unique guest email, an in-stock product from the API) and **File:** as listed in the
  user story's Artifacts. Mark every scenario **Smoke**.
- End with an AC → scenario table.
- Save it as specs/toolshop-checkout-demo-test-plan.md
```

**Expected Output:** `specs/toolshop-checkout-demo-test-plan.md` with 3–4 happy-path scenarios and the AC table.

---

## ⚙️ STEP 3: Generate the Automation (~3 min)

**Prompt:**
```
Use the playwright-test-generator agent to automate specs/toolshop-checkout-demo-test-plan.md.

Follow .github/skills/toolshop-playwright-framework/SKILL.md and reuse what exists. Do not
create a page object or flow method unless a locator or step is really missing.

- **Files:**
  - products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts (AC1)
  - products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts (AC2, AC3 and the
    end-to-end test)
- **Imports and steps:**
  - `test` and `expect` come from products/toolshop/fixtures/toolshop.fixture.ts.
  - Use the steps of CheckoutFlow: addToCart, openCart, proceedFromCart, continueAsGuest,
    proceedAsGuestToBilling, fillBillingAddress, proceedToPayment, payWith('cash-on-delivery'),
    confirmOrder (shortcut: reachPaymentAsGuest).
- **Data:** `catalogue.inStock()` and `guest`; messages from models/checkout-messages.const.ts.
- **Describe:**
  - tags `['@toolshop', '@UI', '@<domain>', '@SCRUM-101']`, where the domain is @cart or @orders
  - annotations `jira: SCRUM-101` and `ac`
- **Each test:** title `TC-<id>: …` with `tc('TC-<id>', { tier: '@smoke' })`, and
  `// Arrange`, `// Act`, `// Assert` comments.
- **Orders:** only one test in the run confirms an order: either the AC3 test or the
  end-to-end test, not both.
- **Rules:** no page.waitForTimeout(), no hard-coded URL, no raw locators in specs.

Then run the app-free checks: npx playwright test --project=unit
```

**Expected Output:** the 2 spec files, with `--project=unit` green (layout rules and tag lint).

---

## 🔧 STEP 4: Run and Heal (~2 min)

**Prompt:**
```
Run the demo tests on Chromium:

npx playwright test products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts --project=toolshop-regression --project=toolshop-integration

If a test fails, use the playwright-test-healer agent:

- Fix the cause in the page object, the flow or the fixture, not in the spec.
- Never weaken an assertion that matches the user story, never add page.waitForTimeout(), and
  never change retries or timeouts.
- Make at most 2 heal rounds. If a test still fails, mark it test.fixme() with the reason and
  stop. A real application defect gets test.fail() with an `issue` annotation.

When everything is green, run the AC1 file once more with --repeat-each=2. It places no order.
Record the pass/fail counts and the duration of each run.
```

**Expected Output:** all demo tests green on Chromium (or fixme/fail with a reason), a heal log of at most 2 rounds, and the durations.

---

## 📊 STEP 5: Run Summary (~0.5 min)

**Prompt:**
```
Write a short run summary to reports/SCRUM-101-demo-run.md (at most about 40 lines):
- Date, environment (URL, browser, Playwright version)
- AC → TC → file table
- Results: passed / failed / skipped, duration of each run
- Healing done (or "none") and any defect found, with steps and expected vs actual
- Time spent per workflow step against the 5–10 minute budget
- Definition of Done from the user story, each item checked or not
```

**Expected Output:** `reports/SCRUM-101-demo-run.md`.

---

## 🚀 STEP 6: Commit and Push to qa/s6 (~1 min)

**Git Repository URL:** `git@github.com:khaingo-kms/playwright-workshop.git`
**Target branch:** `qa/s6` (never push to `main`)

**Prompt:**
```
Commit the demo artifacts with local git over SSH to the branch qa/s6 of
git@github.com:khaingo-kms/playwright-workshop.git.

1. ssh -T git@github.com must answer "Hi khaingo-kms!"; otherwise stop and report.
2. Work in a clone of qa/s6 (do not run git init in the workspace). Copy the artifacts into
   the same paths in the clone.
3. Stage only:
   - .github/agents/user-stories/SCRUM-101-toolshop-checkout-story-demo.md
   - specs/toolshop-checkout-demo-test-plan.md
   - products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts
   - products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts
   - any page object, flow or fixture file the generator or healer changed
   - reports/SCRUM-101-demo-run.md
   Never stage .mcp.json, .env, node_modules/, test-results/ or playwright-report/.
   Check git status and git diff --cached --stat.
4. Commit message:
   "test(demo): Add SCRUM-101 happy-path checkout demo

   - Add demo user story and happy-path test plan (AC1-AC3)
   - Add Chromium smoke tests for add to cart and guest checkout
   - Add demo run summary

   Refs SCRUM-101"
5. git push origin qa/s6. No force-push: if the push is rejected, stop and report.
6. Report the commit hash, the files and the test result.
```

A pull request is optional in the demo. If you open one, follow Step 7 of [QAEnd2EndPromptFile.md](QAEnd2EndPromptFile.md): GitHub MCP server only, stop on 401/403, never merge.

---

## 🎬 Single Combined Prompt (for the Video Demo)

```
Run the SCRUM-101 demo QA workflow in about 5–10 minutes, happy path only, Chromium only,
with at most 1 order on the shared Toolshop environment. Follow
.github/skills/toolshop-playwright-framework/SKILL.md and reuse the existing framework.

STEP 1 - Read .github/agents/user-stories/SCRUM-101-toolshop-checkout-story-demo.md and summarise it
in 5 bullets.
STEP 2 - Use the playwright-test-planner agent (seed products/toolshop/seed.spec.ts) to explore only
the pages of AC1–AC3, without placing an order, and save 3–4 positive Smoke scenarios to
specs/toolshop-checkout-demo-test-plan.md.
STEP 3 - Use the playwright-test-generator agent to write
products/toolshop/specs/regression/cart/add-to-cart-demo.spec.ts and
products/toolshop/specs/integration/orders/guest-checkout-demo.spec.ts with CheckoutFlow, the
catalogue and guest fixtures, tags @toolshop @UI @cart|@orders @SCRUM-101 and tc(id, { tier: '@smoke' }).
Only one test confirms an order. Run npx playwright test --project=unit.
STEP 4 - Run both files on toolshop-regression and toolshop-integration. Heal failures with the
playwright-test-healer agent in at most 2 rounds, without weakening assertions or adding waits.
STEP 5 - Write a short run summary to reports/SCRUM-101-demo-run.md, including the time per step.
STEP 6 - Commit only the demo artifacts with local git and push over SSH to qa/s6 of
git@github.com:khaingo-kms/playwright-workshop.git (never main, never force, never .env or .mcp.json).

Give a one-line status update after each step.
```
