# End-to-End QA Workflow with Natural Language

## Workflow Overview
This prompt guides you through a complete 7-step QA workflow using MCP servers and AI agents to go from user story to committed automated test scripts.

**User story:** SCRUM-102 – Toolshop Cart & Checkout Process
**Application:** Toolshop – http://45.77.169.70:4200 (API docs: http://45.77.169.70:8091/api/documentation)

| Artifact | Path |
|----------|------|
| User story | `.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md` |
| Test plan | `specs/toolshop-checkout-test-plan.md` |
| Automation scripts (TypeScript) | `products/toolshop/` (specs in `products/toolshop/specs/`; framework: `specs/FRAMEWORK-GUIDE.md`, skill `.github/skills/toolshop-playwright-framework/`) |
| Test report | `reports/SCRUM-102-checkout-test-report.md` |

> ⚠️ The Toolshop environment is shared by the whole cohort and reset before every session. Do not change the demo accounts' passwords, do not run load or security tests, and make every test create its own data (e.g. a unique guest email per run).
>
> The report goes to `reports/`, not `test-results/`: Playwright empties `test-results/` at the start of every run and the folder is in `.gitignore`.

---

## 🎯 STEP 1: Read User Story

**Prompt:**
```
I need to start a new testing workflow. Please read the user story from the file:
.github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md

Summarize the key requirements, acceptance criteria (AC1–AC6, including AC3a Guest Checkout),
business rules, known issues and testing scope.
```

**Expected Output:**
- Summary of the user story (4-step checkout wizard on `/checkout`: Cart → Sign in → Billing Address → Payment)
- List of acceptance criteria AC1, AC2, AC3, AC3a, AC4, AC5, AC6
- Application URL, API docs URL and test credentials
- Business rules and the 2 known issues on the Payment step
- Key features to test: add to cart, cart update/delete, sign in / guest checkout, billing address, 5 payment methods with validation, order confirmation and invoice

---

## 📝 STEP 2: Create Test Plan

**Prompt:**
```
Based on the user story SCRUM-102 that we just reviewed, use the playwright-test-planner agent to:

1. Read the application URL and test credentials from the user story
2. Explore the Toolshop application and understand all workflows mentioned in the acceptance criteria:
   - Product detail page and Add to cart (AC1), including an out-of-stock product
   - Cart review, quantity update and delete (AC2)
   - Sign in with valid / invalid credentials and the "already logged in" state (AC3)
   - Continue as Guest with empty, invalid and valid data (AC3a)
   - Billing address with postcode lookup and mandatory fields (AC4)
   - All 5 payment methods and their field validations (AC5)
   - Order confirmation, invoice number and "My account → Invoices" (AC6)

3. Create a comprehensive test plan that covers all acceptance criteria and business rules, including:
   - Happy path scenarios (logged-in customer and guest, each payment method)
   - Negative scenarios (invalid login, empty/invalid guest fields, empty billing fields,
     invalid Credit Card / Bank Transfer / Gift Card data)
   - Edge cases and boundary conditions (quantity 1 and 99, card expiry in the past,
     CVV 3/4 digits, gift card number exactly 16 characters, validation code exactly 4 characters,
     payment values kept when switching methods)
   - Navigation flow tests (Continue Shopping, Proceed to checkout between steps)
   - UI element validation (toast messages, cart badge, totals, disabled buttons)
   - Scenarios that document the Known Issues (Confirm enabled on an untouched empty form,
     "Unknown error" for Buy Now Pay Later without installments)

4. Save the test plan as: specs/toolshop-checkout-test-plan.md

Ensure each test scenario includes:
- Clear test case title and the AC it covers
- Detailed step-by-step instructions
- Expected results for each step (use the exact messages from the user story)
- Test data requirements (accounts, products, unique guest email, payment data)
```

**Expected Output:**
- Complete test plan markdown file saved to `specs/toolshop-checkout-test-plan.md`
- Scenarios organized by AC with clear structure
- Traceability from every AC and business rule to at least one scenario
- Browser exploration screenshots (if needed)

---

## 🧪 STEP 3: Perform Exploratory Testing

**Prompt:**
```
Now I need to perform manual exploratory testing using Playwright MCP browser tools.

Please read the test plan from: specs/toolshop-checkout-test-plan.md

Then execute the test scenarios defined in that plan on http://45.77.169.70:4200:
1. Use Playwright browser tools to manually execute each test scenario from the plan
2. Follow the step-by-step instructions in each test case
3. Verify expected results match actual results (exact toast / error / confirmation texts)
4. Take screenshots at key steps and error states
5. Record the locators that work (data-test attributes, roles, labels), e.g. for the
   cart row delete button, which has no data-test attribute
6. Re-check the 2 Known Issues from the user story and note whether they still occur
7. Document your findings:
   - Test execution results for each scenario
   - Any UI inconsistencies or unexpected behaviors
   - Missing validations or bugs discovered
   - Screenshots as evidence

Rules: use the demo customer accounts only for logging in (never change their passwords),
use a unique guest email per run (e.g. guest+<timestamp>@example.com), and do not run
load or security tests.
```

**Expected Output:**
- Manual test execution results per scenario
- Screenshots of the application at various states
- List of working locators per step
- List of observations and findings, including the status of the Known Issues
- Any issues discovered during exploration

---

## ⚙️ STEP 4: Generate Automation Scripts

**Prompt:**
```
Now I need to create automated test scripts using the playwright-test-generator agent.

Please review:
1. Test plan from: specs/toolshop-checkout-test-plan.md (for test scenarios and steps)
2. Exploratory testing results from Step 3 (for actual element selectors and UI insights)
3. The Technical Notes in .github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md

Using insights from the manual exploratory testing:
- Leverage the element selectors and locators that were successfully used in Step 3
- Prefer locators in this order: getByRole → getByLabel → getByPlaceholder/getByText → getByTestId
  (data-test attributes such as add-to-cart, quantity, cart-quantity, cart-total, proceed-1/2/3,
  guest-submit, payment-method, finish, payment-success-message)
- Apply wait strategies and UI behaviors observed during manual testing
- Incorporate any workarounds for UI quirks discovered

Before generating, check playwright.config.ts: it must set baseURL from the BASE_URL env variable
(default http://45.77.169.70:4200) and testIdAttribute: 'data-test'. Add them if missing; do not
change retries or timeouts.

Generate Playwright TypeScript automation scripts (Playwright v1.65.1):
1. Create scripts for each test scenario from the test plan
2. Organize scripts into test suite files per AC in: products/toolshop/
   (e.g. add-to-cart.spec.ts, cart.spec.ts, sign-in.spec.ts, guest-checkout.spec.ts,
   billing-address.spec.ts, payment.spec.ts, order-confirmation.spec.ts)
3. Use the test case names and steps from the test plan
4. Use reliable selectors and strategies from exploratory testing

Requirements for all scripts:
- Follow Playwright best practices; every action and assertion uses await
- Include proper assertions using expect() with web-first assertions
- Use descriptive test names matching the format in the test plan
- Use robust element selectors discovered during manual testing
- Add comments for complex steps
- No page.waitForTimeout(): wait for conditions (toast text, cart badge, success message)
- The wizard stays on /checkout: assert on visible step content, not on URL changes
- Do not hard-code the base URL: use page.goto('/...') with baseURL
- Each test creates its own data (its own cart items; API setup via Swagger endpoints where it
  speeds things up) and does not depend on state left by other users
- Guest tests use a unique email per run (e.g. with a timestamp)
- Mark tests that cover the Known Issues with test.fail() and a comment that links them to
  the known issue, so the suite stays green while the bug exists
- Add proper test hooks (beforeEach, afterEach)
- Run on the Chromium and Firefox projects (the only projects in playwright.config.ts)

After generating the scripts, run the tests to verify they pass:
npm run test:toolshop && npm run test:toolshop:firefox
```

**Expected Output:**
- TypeScript test suite files created in `products/toolshop/` based on test plan scenarios
- Scripts using robust selectors discovered during exploratory testing
- All scripts follow Playwright best practices and the user story's Technical Notes
- Initial test generation complete

---

## 🔧 STEP 5: Execute and Heal Automation Tests

**Prompt:**
```
Now I need to execute the generated automation scripts and heal any failures using the playwright-test-healer agent.

1. Run all automation scripts in: products/toolshop/
   npm run test:toolshop && npm run test:toolshop:firefox
2. Identify any failing tests
3. For each failing test, use the playwright-test-healer agent to:
   - Analyze the failure (selector issues, timing issues, assertion failures, shared-data collisions)
   - Auto-heal the test by fixing selectors, waiting for the right condition, or adjusting assertions
   - Update the test script with the fixes
   - Do NOT heal a test by weakening an assertion that matches the user story: if the application
     behaves differently from an acceptance criterion, keep the expectation and log it as a defect
   - Do NOT add page.waitForTimeout() or change retries/timeouts in playwright.config.ts
4. Re-run the healed tests to verify they pass
5. Run the suite a second time (and with --repeat-each=2 if time allows) to confirm it is stable
6. Repeat the heal process until all tests are stable and passing
7. Document:
   - Initial test results (pass/fail count per browser)
   - Healing activities performed
   - Final test results after healing
   - Any tests that couldn't be auto-healed, and failures that are real application defects
```

**Expected Output:**
- All automation tests executed on Chromium and Firefox
- Failing tests identified and healed using test-healer agent
- Healed test scripts updated in `products/toolshop/`
- Final stable test execution results
- Summary of healing activities performed and real defects separated from test issues

---

## 📊 STEP 6: Create Test Report

**Prompt:**
```
Now I need to create a comprehensive test execution report based on manual testing, automation execution, and healing activities.

Please compile results from:
- Step 3: Manual exploratory testing results
- Step 4: Generated automation scripts
- Step 5: Automated test execution and healing results

Structure the report as: reports/SCRUM-102-checkout-test-report.md

Include:
1. Executive Summary
   - Total test cases planned
   - Test cases executed (manual + automated)
   - Overall Pass/Fail/Blocked status

2. Manual Test Results
   - Results from Step 3 exploratory testing
   - Screenshots and observations
   - Issues found during manual testing

3. Automated Test Results
   - Initial automation results from Step 5
   - Healing activities performed
   - Final test execution results after healing
   - Test suite execution summary
   - Pass/Fail count for each test suite and each browser (Chromium, Firefox)

4. Defects Log
   - For any failed tests (manual or automated), and for the Known Issues if they still occur:
     * Bug ID
     * Severity (Critical/High/Medium/Low)
     * Title and Description
     * Related AC / business rule
     * Steps to Reproduce
     * Expected vs Actual Behavior
     * Screenshots/Evidence
     * Environment Details (URL, browser, date)

5. Test Coverage Analysis
   - Which acceptance criteria (AC1–AC6, AC3a) and business rules (1–8) are covered
   - Coverage from manual vs automated tests
   - Any gaps in test coverage
   - Recommendations for additional testing

6. Summary and Recommendations
   - Overall quality assessment
   - Risk areas
   - Next steps
   - Definition of Done checklist from the user story, with each item checked or not
```

**Expected Output:**
- Comprehensive test execution report covering both manual and automated testing
- Clear PASS/FAIL status for all test scenarios
- Detailed bug reports for failures and confirmed known issues
- Complete test coverage analysis against AC1–AC6 and the business rules
- Evidence and screenshots attached

---

## 🚀 STEP 7: Commit to Git Repository

**Git Repository URL:** `git@github.com:khaingo-kms/playwright-workshop.git`
**Target branch:** `qa/s6` (never push to `main`)

> Commit and push go through local `git` over SSH (`~/.ssh/config` maps `github.com` to the key `khaingo-github-new`). The GitHub MCP server is used only to open the pull request; its token comes from the `GITHUB_PAT` environment variable and needs only Contents: Read-only and Pull requests: Read and write.

**Prompt:**
```
Now I need to commit all the test artifacts to the Git repository with local git over SSH,
and open a pull request with the GitHub MCP server.

Git Repository URL (SSH): git@github.com:khaingo-kms/playwright-workshop.git
GitHub repository: khaingo-kms/playwright-workshop
Target branch: qa/s6

Please perform the following Git operations:

1. Check SSH access with: ssh -T git@github.com
   It must answer "Hi khaingo-kms!". If it does not, stop and report the error.

2. Get a working copy of the branch qa/s6:
   - If the workspace is already a clone of the repository, run git fetch origin and
     git checkout qa/s6
   - Otherwise do not run git init in the workspace: clone the branch into a separate folder
     (git clone --branch qa/s6 git@github.com:khaingo-kms/playwright-workshop.git) and copy
     the test artifacts listed in step 3 into the same paths in that clone
   - If the branch qa/s6 does not exist on the remote, create it from main
     (git push origin origin/main:refs/heads/qa/s6)
   Do all work on qa/s6 and do not commit or push to main or to any other branch.

3. Stage only these test artifacts:
   - .github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md
   - specs/toolshop-checkout-test-plan.md
   - products/toolshop/ and products/index.ts
   - shared/ and scripts/unit/ (the framework, see specs/FRAMEWORK-GUIDE.md)
   - .env.example, tsconfig.json, package.json (if they were changed)
   - reports/SCRUM-102-checkout-test-report.md
   - playwright.config.ts (if it was changed in Step 4)
   Never stage .mcp.json, .env, node_modules/, test-results/ or playwright-report/.
   Run git status and git diff --cached --stat and check that nothing else is staged.

4. Create a commit with the message:
   "feat(tests): Add complete test suite for SCRUM-102 Toolshop checkout workflow
   
   - Add user story documentation
   - Add comprehensive test plan covering AC1-AC6
   - Add test execution report with results
   - Add automated TypeScript test scripts for cart and checkout
   - Include sign-in, guest checkout, billing address, payment validation and order confirmation tests
   
   Resolves SCRUM-102"

5. Push the commit with git over SSH: git push origin qa/s6
   Do not force-push. If the push is rejected, stop and report the error.

6. Open a pull request from qa/s6 into main with the GitHub MCP server:
   - First check whether an open pull request from qa/s6 into main already exists;
     if it does, do not open a second one: report its URL instead
   - Look for a pull request template in the repository (pull_request_template.md or
     .github/PULL_REQUEST_TEMPLATE/) and follow it if there is one
   - Title: "feat(tests): SCRUM-102 Toolshop checkout test suite"
   - Description:
     * Summary of the user story and the acceptance criteria covered (AC1–AC6, AC3a)
     * List of added files (user story, test plan, test scripts, test report)
     * Final test results (pass/fail per browser) and the healing summary from Step 5
     * Defects found and the status of the Known Issues, with a link to
       reports/SCRUM-102-checkout-test-report.md
     * "Resolves SCRUM-102"
   - Do not merge the pull request
   - If the GitHub MCP server returns 401/403, stop and report it: do not open the
     pull request any other way

7. Provide a summary of what was committed (commit hash, files) and the pull request URL
```

**Expected Output:**
- All test artifacts committed with local git and pushed over SSH (no `.mcp.json` or other secrets committed)
- Descriptive commit message following conventional commit format
- Confirmation of successful push to the branch `qa/s6` of the provided repository (nothing pushed to `main`)
- An open pull request from `qa/s6` into `main` (not merged), with its URL
- Summary of changes

---

## 🎬 Complete Workflow Execution

**Single Combined Prompt (for Video Demo):**
```
I want to demonstrate a complete end-to-end QA workflow using natural language and MCP servers.

STEP 1 - READ USER STORY:
First, read the user story from: .github/agents/user-stories/SCRUM-102-toolshop-checkout-story.md
Provide a brief summary of what needs to be tested.

STEP 2 - CREATE TEST PLAN:
Use the playwright-test-planner agent to create a comprehensive test plan based on the user story. The agent should explore the Toolshop application URL from the user story and cover all acceptance criteria (AC1–AC6, AC3a), business rules and known issues. Save it as: specs/toolshop-checkout-test-plan.md

STEP 3 - EXPLORATORY TESTING:
Read the test plan from specs/toolshop-checkout-test-plan.md and use Playwright browser tools to manually execute each test scenario. Document findings with screenshots, record working locators and note any issues discovered. Use a unique guest email and never change the demo accounts.

STEP 4 - GENERATE AUTOMATION SCRIPTS:
Review the test plan (specs/toolshop-checkout-test-plan.md), the exploratory testing results from Step 3 and the Technical Notes in the user story. Use the playwright-test-generator agent to create TypeScript automation scripts leveraging the element selectors and insights discovered during manual testing (getByRole first, data-test attributes as test ids, baseURL instead of a hard-coded URL, no waitForTimeout). Save scripts in products/toolshop/ and run them on Chromium and Firefox.

STEP 5 - EXECUTE AND HEAL TESTS:
Run all automation scripts from products/toolshop/. Use the playwright-test-healer agent to identify and auto-heal any failing tests without weakening assertions that match the user story. Re-run tests until all are stable and passing. Document healing activities and real defects.

STEP 6 - CREATE TEST REPORT:
Create a comprehensive test execution report at: reports/SCRUM-102-checkout-test-report.md
Compile results from Step 3 (manual testing), Step 4 (script generation), and Step 5 (execution and healing). Include PASS/FAIL status, healing summary, defects log, and test coverage analysis against AC1–AC6.

STEP 7 - COMMIT TO GIT:
Commit the test artifacts (never .mcp.json or .env) with local git and a descriptive message referencing SCRUM-102, and push them over SSH to the branch qa/s6 of git@github.com:khaingo-kms/playwright-workshop.git (create the branch from main if it does not exist; never push to main, never force-push). Then use the GitHub MCP server only to open a pull request from qa/s6 into main with a summary of the results and "Resolves SCRUM-102" (reuse the open one if it already exists; do not merge it).

Execute this complete workflow and provide status updates after each step.
```
